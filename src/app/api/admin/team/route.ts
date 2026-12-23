import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles, hashPassword, invalidateGovernanceCache } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { nowIso } from "@/lib/db/sqlite";
import { logAudit } from "@/lib/audit";
import { handleApiError, clientIp } from "@/lib/api/errors";
import { sendOnboardingCredentialsEmail } from "@/lib/email/resend";

interface HierarchyMember {
  email: string | null;
  fullName?: string;
  userId?: string | null;
  roleKey: string;
  title: string;
  level: number;
  department: string;
  reportsTo: string | null;
  permissions: string[];
}

interface HierarchyValue {
  maxActiveCoo?: number;
  members?: HierarchyMember[];
  updatedAt?: string;
}

const provisionSchema = z.object({
  roleKey: z.string().trim().min(2).max(60),
  email: z.string().trim().email("Please enter a valid email address."),
  fullName: z.string().trim().min(2, "Full name is required.").max(120).optional(),
  tempPassword: z.string().min(10, "Temporary password must be at least 10 characters.").max(128).optional(),
});

function generateTempPassword(): string {
  // Cryptographically random 14-char readable password meeting complexity rules
  const raw = crypto.randomBytes(12).toString("base64url").replace(/[^A-Za-z0-9]/g, "A");
  return `Aj-${raw.slice(0, 10)}!9`;
}

export async function GET() {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const allowed =
      Boolean(user.isAdvisor) ||
      user.roles.includes("super_admin") ||
      user.hierarchyLevel === 1 ||
      user.hierarchyLevel === 2 ||
      user.hierarchyLevel === 3;
    if (!allowed) {
      return NextResponse.json(
        { error: "Organisation Chart access is restricted to CEO, COO, VP Ops, and Advisory Board." },
        { status: 403 }
      );
    }
    const sb = getSupabaseAdmin();

    const [{ data: setting }, { data: advisorSetting }, { count: profCount }, { count: opCount }, { data: dbUsers }] =
      await Promise.all([
        sb.from("system_settings").select("value_json").eq("key", "org_hierarchy").maybeSingle(),
        sb.from("system_settings").select("value_json").eq("key", "advisory_board").maybeSingle(),
        sb.from("professional_profiles").select("id", { count: "exact", head: true }).is("deleted_at", null),
        sb.from("operator_organisations").select("id", { count: "exact", head: true }).is("deleted_at", null),
        sb.from("users").select("id, email, full_name, status, notification_preferences").is("deleted_at", null),
      ]);

    const advisorsRaw =
      (
        advisorSetting?.value_json as {
          advisors?: Array<{
            userId: string;
            email: string;
            fullName: string;
            title: string;
            specialty: string;
            status: "active" | "suspended";
            permissions: string[];
          }>;
        } | null
      )?.advisors || [];

    const advisors = advisorsRaw
      .filter((a) => a.status !== "suspended")
      .map((a) => ({
        userId: a.userId,
        email: a.email,
        fullName: a.fullName,
        title: a.title || "Strategic Advisor",
        specialty: a.specialty || "Advisory Board",
        permissions: a.permissions || [],
      }));

    const val = (setting?.value_json as HierarchyValue | null) || {
      maxActiveCoo: 1,
      members: [],
    };

    const userByEmail = new Map(
      (dbUsers || []).map((u: { id: string; email: string; full_name: string; status: string; notification_preferences: Record<string, unknown> | null }) => [
        u.email.toLowerCase(),
        u,
      ])
    );

    const enrichedMembers = (val.members ?? []).map((m) => {
      const dbUser = m.email ? userByEmail.get(m.email.toLowerCase()) : undefined;
      const prefs = (dbUser?.notification_preferences || {}) as Record<string, unknown>;
      const mustChangePassword = Boolean(prefs.must_change_password);
      const onboardingCompleted = dbUser
        ? prefs.onboarding_completed === undefined
          ? !mustChangePassword
          : Boolean(prefs.onboarding_completed)
        : false;
      return {
        ...m,
        userId: dbUser?.id || m.userId || null,
        fullName: dbUser?.full_name || m.fullName || m.title,
        hasAccount: Boolean(dbUser),
        accountStatus: dbUser?.status || null,
        mustChangePassword,
        onboardingCompleted,
      };
    });

    const canManageTeam =
      !user.isAdvisor &&
      (user.roles.includes("super_admin") || user.permissions.includes("roles.manage"));
    const canSendEmail =
      !user.isAdvisor &&
      (user.roles.includes("super_admin") ||
        user.hierarchyLevel === 1 ||
        user.hierarchyLevel === 2 ||
        user.hierarchyLevel === 3);

    return NextResponse.json({
      maxActiveCoo: val.maxActiveCoo ?? 1,
      members: enrichedMembers,
      advisors,
      updatedAt: val.updatedAt ?? null,
      canManageTeam,
      canSendEmail,
      level5Counts: {
        professionals: profCount ?? 0,
        operators: opCount ?? 0,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const actor = await requireRoles(["super_admin", "admin_staff"]);
    const canManage =
      actor.roles.includes("super_admin") || actor.permissions.includes("roles.manage");
    if (!canManage) {
      return NextResponse.json(
        { error: "Only the CEO can provision executive accounts or issue temporary passwords." },
        { status: 403 }
      );
    }

    const parsed = provisionSchema.parse(await req.json());
    const email = parsed.email.toLowerCase();
    const tempPassword = parsed.tempPassword || generateTempPassword();
    const sb = getSupabaseAdmin();
    const ts = nowIso();

    const { data: setting, error: sErr } = await sb
      .from("system_settings")
      .select("value_json")
      .eq("key", "org_hierarchy")
      .maybeSingle();

    if (sErr || !setting?.value_json) {
      return NextResponse.json(
        { error: formatSupabaseError(sErr) || "Organisation hierarchy configuration not found." },
        { status: 404 }
      );
    }

    const value = setting.value_json as HierarchyValue;
    const members = value.members || [];
    const targetSeat = members.find((m) => m.roleKey === parsed.roleKey);
    if (!targetSeat) {
      return NextResponse.json({ error: "Executive seat not found." }, { status: 404 });
    }

    const targetRoleSlug = targetSeat.level === 1 ? "super_admin" : "admin_staff";
    const { data: roleRow } = await sb
      .from("roles")
      .select("id")
      .eq("slug", targetRoleSlug)
      .maybeSingle();

    if (!roleRow) {
      return NextResponse.json({ error: `Role '${targetRoleSlug}' missing in database.` }, { status: 500 });
    }

    // Look up existing user in public.users
    const { data: existingUser } = await sb
      .from("users")
      .select("id, auth_user_id, full_name, notification_preferences")
      .eq("email", email)
      .maybeSingle();

    const displayName = parsed.fullName || existingUser?.full_name || targetSeat.title;
    const mergedPrefs = {
      ...((existingUser?.notification_preferences as Record<string, unknown>) || {
        email: true,
        in_app: true,
        sms: false,
        expiry_reminders: true,
      }),
      must_change_password: true,
      onboarding_completed: false,
      onboarding_reset_at: ts,
    };

    const passwordHash = await hashPassword(tempPassword);
    let userId: string;

    if (existingUser) {
      userId = existingUser.id;
      // Update Supabase Auth password + metadata
      if (existingUser.auth_user_id) {
        const { error: authErr } = await sb.auth.admin.updateUserById(
          existingUser.auth_user_id,
          {
            password: tempPassword,
            email_confirm: true,
            user_metadata: {
              full_name: displayName,
              must_change_password: true,
              onboarding_completed: false,
            },
          }
        );
        if (authErr) {
          return NextResponse.json({ error: authErr.message }, { status: 500 });
        }
      } else {
        const { data: createdAuth, error: authErr } = await sb.auth.admin.createUser({
          email,
          password: tempPassword,
          email_confirm: true,
          user_metadata: {
            full_name: displayName,
            must_change_password: true,
            onboarding_completed: false,
          },
        });
        if (authErr || !createdAuth?.user) {
          return NextResponse.json(
            { error: authErr?.message || "Failed to create authentication account." },
            { status: 500 }
          );
        }
        await sb.from("users").update({ auth_user_id: createdAuth.user.id }).eq("id", userId);
      }

      const { error: uErr } = await sb
        .from("users")
        .update({
          full_name: displayName,
          password_hash: passwordHash,
          status: "active",
          email_verified: true,
          notification_preferences: mergedPrefs,
          updated_at: ts,
        })
        .eq("id", userId);
      if (uErr) {
        return NextResponse.json({ error: formatSupabaseError(uErr) }, { status: 500 });
      }
    } else {
      // Create brand-new Supabase Auth user + public.users row
      const { data: authData, error: authErr } = await sb.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          full_name: displayName,
          must_change_password: true,
          onboarding_completed: false,
        },
      });
      if (authErr || !authData?.user) {
        return NextResponse.json(
          { error: authErr?.message || "Failed to create authentication account." },
          { status: 500 }
        );
      }

      const { data: newUser, error: insErr } = await sb
        .from("users")
        .insert({
          auth_user_id: authData.user.id,
          email,
          password_hash: passwordHash,
          full_name: displayName,
          status: "active",
          email_verified: true,
          notification_preferences: mergedPrefs,
        })
        .select("id")
        .single();

      if (insErr || !newUser) {
        return NextResponse.json({ error: formatSupabaseError(insErr) }, { status: 500 });
      }
      userId = newUser.id;
    }

    // Ensure proper role assignment exists
    const { data: existingRoleLink } = await sb
      .from("user_roles")
      .select("role_id")
      .eq("user_id", userId)
      .eq("role_id", roleRow.id)
      .maybeSingle();

    if (!existingRoleLink) {
      await sb.from("user_roles").insert({
        user_id: userId,
        role_id: roleRow.id,
        assigned_by: actor.id,
      });
    }

    // Sync org_hierarchy seat email/name/userId (and update reportsTo pointers if email changed)
    const oldEmail = targetSeat.email;
    const updatedMembers = members.map((m) => {
      if (m.roleKey === parsed.roleKey) {
        return { ...m, email, fullName: displayName, userId };
      }
      if (oldEmail && m.reportsTo && m.reportsTo.toLowerCase() === oldEmail.toLowerCase()) {
        return { ...m, reportsTo: email };
      }
      return m;
    });

    await sb
      .from("system_settings")
      .update({
        value_json: {
          ...value,
          members: updatedMembers,
          updatedAt: ts,
        },
      })
      .eq("key", "org_hierarchy");

    invalidateGovernanceCache();
    await logAudit({
      actorUserId: actor.id,
      action: existingUser ? "admin.temp_password_issued" : "admin.account_provisioned",
      entityType: "user",
      entityId: userId,
      afterState: { roleKey: parsed.roleKey, email, mustChangePassword: true },
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    const emailResult = await sendOnboardingCredentialsEmail({
      to: email,
      fullName: displayName,
      title: targetSeat.title,
      tempPassword,
      isAdvisor: false,
    });

    return NextResponse.json({
      ok: true,
      emailSent: emailResult.sent,
      emailSkipped: Boolean(emailResult.skipped),
      credentials: {
        title: targetSeat.title,
        email,
        tempPassword,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
