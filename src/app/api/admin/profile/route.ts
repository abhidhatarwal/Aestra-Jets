import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles, invalidateSessionCache } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  phone: z.string().trim().max(40).optional().nullable(),
  birthday: z.string().trim().max(20).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  preferredContactMethod: z.enum(["email", "phone", "both"]).optional(),
  timezone: z.string().trim().max(80).optional().default("UTC"),
  preferredLanguage: z.string().trim().max(16).optional().default("en"),
  notificationPreferences: z
    .object({
      email: z.boolean(),
      in_app: z.boolean(),
      sms: z.boolean().optional().default(false),
      expiry_reminders: z.boolean().optional().default(true),
    })
    .optional(),
});

export async function GET() {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const sb = getSupabaseAdmin();

    const [{ data: dbUser, error }, { data: setting }, { data: allPerms }] = await Promise.all([
      sb
        .from("users")
        .select(
          "id, email, full_name, phone, avatar_url, status, email_verified, timezone, preferred_language, notification_preferences, last_login_at, created_at, updated_at"
        )
        .eq("id", user.id)
        .maybeSingle(),
      sb.from("system_settings").select("value_json").eq("key", "org_hierarchy").maybeSingle(),
      sb.from("permissions").select("code, module, description"),
    ]);

    if (error || !dbUser) {
      return NextResponse.json(
        { error: formatSupabaseError(error) || "Profile not found." },
        { status: 404 }
      );
    }

    const members =
      (
        setting?.value_json as {
          members?: Array<{
            email: string | null;
            title: string;
            level: number;
            department: string;
            reportsTo: string | null;
            roleKey: string;
          }>;
        } | null
      )?.members || [];

    const seat = members.find(
      (m) => m.email && m.email.toLowerCase() === dbUser.email.toLowerCase()
    );
    const manager = seat?.reportsTo
      ? members.find((m) => m.email && m.email.toLowerCase() === seat.reportsTo?.toLowerCase())
      : null;

    const directReports = members
      .filter((m) => m.reportsTo && m.reportsTo.toLowerCase() === dbUser.email.toLowerCase())
      .map((m) => ({ title: m.title, department: m.department, email: m.email, level: m.level }));

    const permMap = new Map(
      (allPerms || []).map((p: { code: string; module: string; description: string }) => [
        p.code,
        p,
      ])
    );

    const permissionDetails = user.permissions.map((code) => ({
      code,
      module: permMap.get(code)?.module || "general",
      description: permMap.get(code)?.description || code,
    }));

    return NextResponse.json({
      profile: {
        id: dbUser.id,
        email: dbUser.email,
        fullName: dbUser.full_name,
        phone: dbUser.phone || "",
        birthday:
          (dbUser.notification_preferences as { date_of_birth?: string } | null)?.date_of_birth || "",
        location:
          (dbUser.notification_preferences as { location?: string } | null)?.location || "",
        preferredContactMethod:
          (dbUser.notification_preferences as { preferred_contact_method?: string } | null)
            ?.preferred_contact_method || "email",
        avatarUrl: dbUser.avatar_url || null,
        status: dbUser.status,
        emailVerified: Boolean(dbUser.email_verified),
        timezone: dbUser.timezone || "UTC",
        preferredLanguage: dbUser.preferred_language || "en",
        notificationPreferences: dbUser.notification_preferences || {
          email: true,
          in_app: true,
          sms: false,
          expiry_reminders: true,
        },
        lastLoginAt: dbUser.last_login_at,
        createdAt: dbUser.created_at,
        updatedAt: dbUser.updated_at,
        level: seat?.level ?? user.hierarchyLevel ?? 1,
        designation: seat?.title ?? user.executiveTitle ?? "CEO",
        department: seat?.department ?? user.department ?? "Executive Board",
        reportsToEmail: seat?.reportsTo ?? null,
        reportsToTitle: manager?.title ?? null,
        directReports,
        permissions: permissionDetails,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const parsed = updateProfileSchema.parse(await req.json());
    const sb = getSupabaseAdmin();

    const { data: existingPrefs } = await sb
      .from("users")
      .select("notification_preferences")
      .eq("id", user.id)
      .maybeSingle();

    const mergedPrefs = {
      ...((existingPrefs?.notification_preferences as Record<string, unknown>) || {
        email: true,
        in_app: true,
        sms: false,
        expiry_reminders: true,
      }),
      ...(parsed.notificationPreferences || {}),
      date_of_birth: parsed.birthday || null,
      ...(parsed.location !== undefined ? { location: parsed.location || null } : {}),
      ...(parsed.preferredContactMethod
        ? { preferred_contact_method: parsed.preferredContactMethod }
        : {}),
    };

    const { error } = await sb
      .from("users")
      .update({
        full_name: parsed.fullName,
        phone: parsed.phone || null,
        timezone: parsed.timezone,
        preferred_language: parsed.preferredLanguage,
        notification_preferences: mergedPrefs,
      })
      .eq("id", user.id);

    if (error) {
      return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
    }

    invalidateSessionCache(user.id);
    await logAudit({
      actorUserId: user.id,
      action: "admin.profile_updated",
      entityType: "user",
      entityId: user.id,
      afterState: { fullName: parsed.fullName, phone: parsed.phone, timezone: parsed.timezone },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
