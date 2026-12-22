import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles, hashPassword, setSessionCookie, invalidateGovernanceCache } from "@/lib/auth/session";
import {
  getSupabaseAdmin,
  getSupabaseAuthClient,
  formatSupabaseError,
} from "@/lib/supabase/admin";
import { nowIso } from "@/lib/db/sqlite";
import { logAudit } from "@/lib/audit";
import { handleApiError, clientIp } from "@/lib/api/errors";

const onboardingSchema = z
  .object({
    newPassword: z
      .string()
      .min(10, "Password must be at least 10 characters long.")
      .max(128),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
    fullName: z.string().trim().min(2, "Full name is required.").max(120),
    phone: z.string().trim().min(6, "Phone number is required.").max(40),
    birthday: z.string().trim().max(20).optional().nullable(),
    location: z.string().trim().max(120).optional().nullable(),
    timezone: z.string().trim().max(80).optional().default("Asia/Kolkata"),
    preferredLanguage: z.string().trim().max(16).optional().default("en"),
    preferredContactMethod: z
      .enum(["email", "phone", "both"])
      .optional()
      .default("email"),
    notificationPreferences: z
      .object({
        email: z.boolean().default(true),
        in_app: z.boolean().default(true),
      })
      .optional(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export async function GET() {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const sb = getSupabaseAdmin();

    const { data: dbUser, error } = await sb
      .from("users")
      .select(
        "id, email, full_name, phone, timezone, preferred_language, notification_preferences"
      )
      .eq("id", user.id)
      .maybeSingle();

    if (error || !dbUser) {
      return NextResponse.json(
        { error: formatSupabaseError(error) || "Account not found." },
        { status: 404 }
      );
    }

    const prefs = (dbUser.notification_preferences || {}) as Record<string, unknown>;

    return NextResponse.json({
      account: {
        email: dbUser.email,
        fullName: dbUser.full_name || "",
        phone: dbUser.phone || "",
        birthday: String(prefs.date_of_birth || ""),
        location: String(prefs.location || ""),
        timezone: dbUser.timezone || "Asia/Kolkata",
        preferredLanguage: dbUser.preferred_language || "en",
        preferredContactMethod: String(prefs.preferred_contact_method || "email"),
        designation: user.executiveTitle || (user.roles.includes("super_admin") ? "CEO" : "Operations Staff"),
        department: user.department || "Executive Board",
        level: user.hierarchyLevel ?? 1,
        mustChangePassword: Boolean(prefs.must_change_password),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const parsed = onboardingSchema.parse(await req.json());
    const sb = getSupabaseAdmin();
    const sbAuth = getSupabaseAuthClient();

    const { data: dbUser, error: fetchErr } = await sb
      .from("users")
      .select("id, email, auth_user_id, password_hash, notification_preferences")
      .eq("id", user.id)
      .maybeSingle();

    if (fetchErr || !dbUser) {
      return NextResponse.json(
        { error: formatSupabaseError(fetchErr) || "Account not found." },
        { status: 404 }
      );
    }

    // Ensure the executive chooses a genuinely new password different from the preset temp password
    const { data: sameCheck, error: sameErr } = await sbAuth.auth.signInWithPassword({
      email: dbUser.email,
      password: parsed.newPassword,
    });
    if (!sameErr && sameCheck?.user) {
      return NextResponse.json(
        { error: "Please choose a new password different from your temporary password." },
        { status: 400 }
      );
    }

    // Update password in Supabase Auth
    if (dbUser.auth_user_id) {
      const { error: authUpdateErr } = await sb.auth.admin.updateUserById(
        dbUser.auth_user_id,
        {
          password: parsed.newPassword,
          email_confirm: true,
          user_metadata: {
            full_name: parsed.fullName,
            must_change_password: false,
            onboarding_completed: true,
          },
        }
      );
      if (authUpdateErr) {
        return NextResponse.json(
          { error: authUpdateErr.message || "Unable to update authentication password." },
          { status: 500 }
        );
      }
    }

    const existingPrefs = (dbUser.notification_preferences || {}) as Record<string, unknown>;
    const ts = nowIso();
    const mergedPrefs = {
      ...existingPrefs,
      email: parsed.notificationPreferences?.email ?? true,
      in_app: parsed.notificationPreferences?.in_app ?? true,
      sms: Boolean(existingPrefs.sms ?? false),
      expiry_reminders: Boolean(existingPrefs.expiry_reminders ?? true),
      date_of_birth: parsed.birthday || null,
      location: parsed.location || null,
      preferred_contact_method: parsed.preferredContactMethod,
      must_change_password: false,
      onboarding_completed: true,
      onboarding_completed_at: ts,
    };

    const newHash = await hashPassword(parsed.newPassword);

    const { error: updateErr } = await sb
      .from("users")
      .update({
        full_name: parsed.fullName,
        phone: parsed.phone,
        timezone: parsed.timezone,
        preferred_language: parsed.preferredLanguage,
        password_hash: newHash,
        notification_preferences: mergedPrefs,
        updated_at: ts,
      })
      .eq("id", user.id);

    if (updateErr) {
      return NextResponse.json({ error: formatSupabaseError(updateErr) }, { status: 500 });
    }

    // Sync full name into org_hierarchy directory metadata if this user holds an executive seat
    const { data: setting } = await sb
      .from("system_settings")
      .select("value_json")
      .eq("key", "org_hierarchy")
      .maybeSingle();

    if (setting?.value_json) {
      const value = setting.value_json as {
        maxActiveCoo?: number;
        updatedAt?: string;
        members?: Array<{
          email: string | null;
          fullName?: string;
          userId?: string | null;
          roleKey: string;
          title: string;
          level: number;
          department: string;
          reportsTo: string | null;
          permissions: string[];
        }>;
      };
      if (Array.isArray(value.members)) {
        const updatedMembers = value.members.map((m) =>
          m.email && m.email.toLowerCase() === dbUser.email.toLowerCase()
            ? { ...m, fullName: parsed.fullName, userId: user.id }
            : m
        );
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
      }
    }

    invalidateGovernanceCache();
    await setSessionCookie(user.id, user.primaryRole);

    await logAudit({
      actorUserId: user.id,
      action: "admin.onboarding_completed",
      entityType: "user",
      entityId: user.id,
      afterState: {
        email: dbUser.email,
        fullName: parsed.fullName,
        phone: parsed.phone,
        location: parsed.location || null,
        onboardingCompleted: true,
      },
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({ ok: true, redirectTo: "/admin" });
  } catch (err) {
    return handleApiError(err);
  }
}
