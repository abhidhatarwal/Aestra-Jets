import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles, hashPassword, invalidateGovernanceCache } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { nowIso } from "@/lib/db/sqlite";
import { logAudit } from "@/lib/audit";
import { handleApiError, clientIp } from "@/lib/api/errors";
import { sendOnboardingCredentialsEmail } from "@/lib/email/resend";
import type { AdvisorMember } from "@/types";

const ADVISORY_KEY = "advisory_board";

const createAdvisorSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  title: z.string().trim().min(2).max(80).optional().default("Strategic Advisor"),
  specialty: z.string().trim().min(2, "Specialty / focus area is required.").max(120),
  termEndDate: z.string().trim().max(20).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
  allowFinanceView: z.boolean().optional().default(false),
  tempPassword: z
    .string()
    .min(10, "Temporary password must be at least 10 characters.")
    .max(128)
    .optional(),
});

const patchAdvisorSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("edit"),
    userId: z.string().uuid(),
    fullName: z.string().trim().min(2).max(120),
    title: z.string().trim().min(2).max(80),
    specialty: z.string().trim().min(2).max(120),
    termEndDate: z.string().trim().max(20).optional().nullable(),
    notes: z.string().trim().max(500).optional().nullable(),
    status: z.enum(["active", "suspended"]),
    allowFinanceView: z.boolean().default(false),
  }),
  z.object({
    action: z.literal("reset_credentials"),
    userId: z.string().uuid(),
    tempPassword: z
      .string()
      .min(10, "Temporary password must be at least 10 characters.")
      .max(128)
      .optional(),
  }),
]);

function generateTempPassword(): string {
  const raw = crypto.randomBytes(12).toString("base64url").replace(/[^A-Za-z0-9]/g, "A");
  return `Adv-${raw.slice(0, 10)}!9`;
}

async function requireCeo() {
  const actor = await requireRoles(["super_admin"]);
  if (!actor.roles.includes("super_admin") && actor.hierarchyLevel !== 1) {
    throw Object.assign(new Error("Advisory Board management is restricted to the CEO."), {
      status: 403,
    });
  }
  return actor;
}

async function loadAdvisors(sb: ReturnType<typeof getSupabaseAdmin>): Promise<AdvisorMember[]> {
  const { data } = await sb
    .from("system_settings")
    .select("value_json")
    .eq("key", ADVISORY_KEY)
    .maybeSingle();

  const val = data?.value_json as { advisors?: AdvisorMember[] } | null;
  return Array.isArray(val?.advisors) ? val.advisors : [];
}

async function saveAdvisors(
  sb: ReturnType<typeof getSupabaseAdmin>,
  advisors: AdvisorMember[],
  updatedBy: string
) {
  const ts = nowIso();
  const payload = { advisors, updatedAt: ts };
  const { data: existing } = await sb
    .from("system_settings")
    .select("id")
    .eq("key", ADVISORY_KEY)
    .maybeSingle();

  if (existing) {
    const { error } = await sb
      .from("system_settings")
      .update({ value_json: payload, updated_by: updatedBy, updated_at: ts })
      .eq("key", ADVISORY_KEY);
    if (error) throw new Error(formatSupabaseError(error));
  } else {
    const { error } = await sb.from("system_settings").insert({
      key: ADVISORY_KEY,
      category: "governance",
      value_json: payload,
      description: "CEO-managed Advisory Board read-only accounts.",
      updated_by: updatedBy,
      updated_at: ts,
    });
    if (error) throw new Error(formatSupabaseError(error));
  }
  invalidateGovernanceCache();
}

export async function GET() {
  try {
    await requireCeo();
    const sb = getSupabaseAdmin();
    const advisors = await loadAdvisors(sb);

    if (advisors.length === 0) {
      return NextResponse.json({ advisors: [] });
    }

    const ids = advisors.map((a) => a.userId);
    const { data: dbUsers } = await sb
      .from("users")
      .select("id, email, full_name, status, phone, notification_preferences, last_login_at")
      .in("id", ids)
      .is("deleted_at", null);

    const byId = new Map(
      (dbUsers || []).map((u: Record<string, unknown>) => [String(u.id), u])
    );

    const enriched = advisors.map((a) => {
      const u = byId.get(a.userId) as
        | {
            full_name?: string;
            status?: string;
            phone?: string | null;
            notification_preferences?: Record<string, unknown> | null;
            last_login_at?: string | null;
          }
        | undefined;
      const prefs = (u?.notification_preferences || {}) as Record<string, unknown>;
      const mustChangePassword = Boolean(prefs.must_change_password);
      return {
        ...a,
        fullName: u?.full_name || a.fullName,
        phone: u?.phone || "",
        status: (u?.status === "suspended" ? "suspended" : a.status) as "active" | "suspended",
        mustChangePassword,
        onboardingCompleted: u
          ? prefs.onboarding_completed === undefined
            ? !mustChangePassword
            : Boolean(prefs.onboarding_completed)
          : false,
        lastLoginAt: u?.last_login_at || null,
      };
    });

    return NextResponse.json({ advisors: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const actor = await requireCeo();
    const parsed = createAdvisorSchema.parse(await req.json());
    const email = parsed.email.toLowerCase();
    const sb = getSupabaseAdmin();
    const ts = nowIso();

    // Prevent colliding with an existing user account
    const { data: existingUser } = await sb
      .from("users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const { data: staffRole } = await sb
      .from("roles")
      .select("id")
      .eq("slug", "admin_staff")
      .maybeSingle();
    if (!staffRole) {
      return NextResponse.json({ error: "admin_staff role is missing." }, { status: 500 });
    }

    const tempPassword = parsed.tempPassword || generateTempPassword();
    const passwordHash = await hashPassword(tempPassword);

    const { data: authData, error: authErr } = await sb.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        full_name: parsed.fullName,
        must_change_password: true,
        onboarding_completed: false,
        is_advisor: true,
      },
    });
    if (authErr || !authData?.user) {
      return NextResponse.json(
        { error: authErr?.message || "Failed to create advisor auth account." },
        { status: 500 }
      );
    }

    const prefs = {
      email: true,
      in_app: true,
      sms: false,
      expiry_reminders: false,
      must_change_password: true,
      onboarding_completed: false,
      onboarding_reset_at: ts,
    };

    const { data: insertedUser, error: insErr } = await sb
      .from("users")
      .insert({
        auth_user_id: authData.user.id,
        email,
        password_hash: passwordHash,
        full_name: parsed.fullName,
        status: "active",
        email_verified: true,
        notification_preferences: prefs,
      })
      .select("id")
      .single();

    if (insErr || !insertedUser) {
      await sb.auth.admin.deleteUser(authData.user.id).catch(() => {});
      return NextResponse.json({ error: formatSupabaseError(insErr) }, { status: 500 });
    }

    await sb.from("user_roles").insert({
      user_id: insertedUser.id,
      role_id: staffRole.id,
      assigned_by: actor.id,
    });

    const advisor: AdvisorMember = {
      userId: insertedUser.id,
      email,
      fullName: parsed.fullName,
      title: parsed.title,
      specialty: parsed.specialty,
      termEndDate: parsed.termEndDate || null,
      notes: parsed.notes || null,
      status: "active",
      permissions: parsed.allowFinanceView ? ["finance.view"] : [],
      createdAt: ts,
      updatedAt: ts,
    };

    const existingList = await loadAdvisors(sb);
    await saveAdvisors(sb, [advisor, ...existingList], actor.id);

    await logAudit({
      actorUserId: actor.id,
      action: "advisor.created",
      entityType: "user",
      entityId: insertedUser.id,
      afterState: {
        email,
        fullName: parsed.fullName,
        title: parsed.title,
        specialty: parsed.specialty,
        permissions: advisor.permissions,
      },
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    const emailResult = await sendOnboardingCredentialsEmail({
      to: email,
      fullName: parsed.fullName,
      title: advisor.title,
      tempPassword,
      isAdvisor: true,
    });

    return NextResponse.json({
      ok: true,
      emailSent: emailResult.sent,
      emailSkipped: Boolean(emailResult.skipped),
      advisor,
      credentials: {
        title: advisor.title,
        email,
        tempPassword,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const actor = await requireCeo();
    const parsed = patchAdvisorSchema.parse(await req.json());
    const sb = getSupabaseAdmin();
    const ts = nowIso();

    const advisors = await loadAdvisors(sb);
    const idx = advisors.findIndex((a) => a.userId === parsed.userId);
    if (idx === -1) {
      return NextResponse.json({ error: "Advisor record not found." }, { status: 404 });
    }
    const target = advisors[idx];

    if (parsed.action === "edit") {
      const updatedAdvisor: AdvisorMember = {
        ...target,
        fullName: parsed.fullName,
        title: parsed.title,
        specialty: parsed.specialty,
        termEndDate: parsed.termEndDate || null,
        notes: parsed.notes || null,
        status: parsed.status,
        permissions: parsed.allowFinanceView ? ["finance.view"] : [],
        updatedAt: ts,
      };
      advisors[idx] = updatedAdvisor;
      await saveAdvisors(sb, advisors, actor.id);

      await sb
        .from("users")
        .update({
          full_name: parsed.fullName,
          status: parsed.status,
          updated_at: ts,
        })
        .eq("id", target.userId);

      await logAudit({
        actorUserId: actor.id,
        action: "advisor.updated",
        entityType: "user",
        entityId: target.userId,
        afterState: {
          title: parsed.title,
          specialty: parsed.specialty,
          status: parsed.status,
          permissions: updatedAdvisor.permissions,
        },
        ipAddress: clientIp(req),
        userAgent: req.headers.get("user-agent"),
      });

      return NextResponse.json({ ok: true, advisor: updatedAdvisor });
    }

    // Reset credentials flow
    const { data: dbUser, error: uErr } = await sb
      .from("users")
      .select("id, auth_user_id, email, full_name, notification_preferences")
      .eq("id", target.userId)
      .maybeSingle();

    if (uErr || !dbUser) {
      return NextResponse.json(
        { error: formatSupabaseError(uErr) || "Advisor user account not found." },
        { status: 404 }
      );
    }

    const tempPassword = parsed.tempPassword || generateTempPassword();
    const passwordHash = await hashPassword(tempPassword);

    if (dbUser.auth_user_id) {
      const { error: authErr } = await sb.auth.admin.updateUserById(dbUser.auth_user_id, {
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          full_name: dbUser.full_name,
          must_change_password: true,
          onboarding_completed: false,
          is_advisor: true,
        },
      });
      if (authErr) {
        return NextResponse.json({ error: authErr.message }, { status: 500 });
      }
    }

    const mergedPrefs = {
      ...((dbUser.notification_preferences as Record<string, unknown>) || {
        email: true,
        in_app: true,
      }),
      must_change_password: true,
      onboarding_completed: false,
      onboarding_reset_at: ts,
    };

    await sb
      .from("users")
      .update({
        password_hash: passwordHash,
        status: "active",
        notification_preferences: mergedPrefs,
        updated_at: ts,
      })
      .eq("id", target.userId);

    advisors[idx] = { ...target, status: "active", updatedAt: ts };
    await saveAdvisors(sb, advisors, actor.id);

    await logAudit({
      actorUserId: actor.id,
      action: "advisor.credentials_reset",
      entityType: "user",
      entityId: target.userId,
      afterState: { email: dbUser.email, mustChangePassword: true },
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    const emailResult = await sendOnboardingCredentialsEmail({
      to: dbUser.email,
      fullName: dbUser.full_name,
      title: target.title,
      tempPassword,
      isAdvisor: true,
    });

    return NextResponse.json({
      ok: true,
      emailSent: emailResult.sent,
      emailSkipped: Boolean(emailResult.skipped),
      credentials: {
        title: target.title,
        email: dbUser.email,
        tempPassword,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const actor = await requireCeo();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ error: "userId query parameter is required." }, { status: 400 });
    }

    const sb = getSupabaseAdmin();
    const advisors = await loadAdvisors(sb);
    const target = advisors.find((a) => a.userId === userId);
    if (!target) {
      return NextResponse.json({ error: "Advisor record not found." }, { status: 404 });
    }

    const { data: dbUser } = await sb
      .from("users")
      .select("id, auth_user_id")
      .eq("id", userId)
      .maybeSingle();

    const remaining = advisors.filter((a) => a.userId !== userId);
    await saveAdvisors(sb, remaining, actor.id);

    await sb.from("user_roles").delete().eq("user_id", userId);
    const { error: hardDelErr } = await sb.from("users").delete().eq("id", userId);
    if (hardDelErr) {
      // Preserve historical internal messages/audit FK integrity by soft-deleting & disabling login
      await sb
        .from("users")
        .update({
          status: "deactivated",
          deleted_at: nowIso(),
          auth_user_id: null,
          updated_at: nowIso(),
        })
        .eq("id", userId);
    }
    if (dbUser?.auth_user_id) {
      await sb.auth.admin.deleteUser(dbUser.auth_user_id).catch(() => {});
    }

    await logAudit({
      actorUserId: actor.id,
      action: "advisor.deleted",
      entityType: "user",
      entityId: userId,
      beforeState: { email: target.email, fullName: target.fullName, title: target.title },
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
