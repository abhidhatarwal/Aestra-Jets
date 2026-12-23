import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = await requireRoles(["super_admin", "admin_staff"]);
    const { id } = await context.params;

    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json({ error: "Invalid member ID." }, { status: 400 });
    }

    const sb = getSupabaseAdmin();

    const [{ data: dbUser, error }, { data: settingsRows }, { data: allPerms }, { data: roleLinks }] =
      await Promise.all([
        sb
          .from("users")
          .select(
            "id, email, full_name, phone, status, email_verified, timezone, preferred_language, notification_preferences, created_at, deleted_at"
          )
          .eq("id", id)
          .maybeSingle(),
        sb
          .from("system_settings")
          .select("key, value_json")
          .in("key", ["org_hierarchy", "advisory_board"]),
        sb.from("permissions").select("code, module, description"),
        sb
          .from("user_roles")
          .select("roles(slug)")
          .eq("user_id", id),
      ]);

    if (error || !dbUser || dbUser.deleted_at) {
      return NextResponse.json(
        { error: formatSupabaseError(error) || "Member profile not found." },
        { status: 404 }
      );
    }

    const orgRow = (settingsRows || []).find((r: { key: string }) => r.key === "org_hierarchy");
    const advRow = (settingsRows || []).find((r: { key: string }) => r.key === "advisory_board");

    const members =
      (
        orgRow?.value_json as {
          members?: Array<{
            userId?: string | null;
            email: string | null;
            fullName?: string;
            title: string;
            level: number;
            department: string;
            reportsTo: string | null;
            permissions: string[];
          }>;
        } | null
      )?.members || [];

    const advisors =
      (
        advRow?.value_json as {
          advisors?: Array<{
            userId?: string;
            email: string;
            title?: string;
            specialty?: string;
            termEndDate?: string | null;
            permissions?: string[];
          }>;
        } | null
      )?.advisors || [];

    const seat = members.find(
      (m) =>
        (m.userId && m.userId === dbUser.id) ||
        (m.email && m.email.toLowerCase() === dbUser.email.toLowerCase())
    );
    const advisor = advisors.find(
      (a) =>
        (a.userId && a.userId === dbUser.id) ||
        (a.email && a.email.toLowerCase() === dbUser.email.toLowerCase())
    );

    const roleSlugs = (roleLinks || [])
      .map((rl: { roles: { slug?: string } | Array<{ slug?: string }> | null }) =>
        Array.isArray(rl.roles) ? rl.roles[0]?.slug : rl.roles?.slug
      )
      .filter(Boolean) as string[];

    const isInternal =
      roleSlugs.includes("super_admin") || roleSlugs.includes("admin_staff") || Boolean(seat || advisor);

    // Restrict non-executive external user lookups to CEO/COO/VP Ops
    const canViewExternal =
      !viewer.isAdvisor &&
      (viewer.roles.includes("super_admin") ||
        viewer.hierarchyLevel === 1 ||
        viewer.hierarchyLevel === 2 ||
        viewer.hierarchyLevel === 3);

    if (!isInternal && !canViewExternal) {
      return NextResponse.json(
        { error: "You do not have permission to view this user profile." },
        { status: 403 }
      );
    }

    const prefs = (dbUser.notification_preferences || {}) as Record<string, unknown>;
    const permMap = new Map(
      (allPerms || []).map((p: { code: string; module: string; description: string }) => [
        p.code,
        p,
      ])
    );

    const manager = seat?.reportsTo
      ? members.find((m) => m.email && m.email.toLowerCase() === seat.reportsTo?.toLowerCase())
      : null;

    const directReports = seat
      ? members
          .filter((m) => m.reportsTo && m.reportsTo.toLowerCase() === dbUser.email.toLowerCase())
          .map((m) => ({
            userId: m.userId || null,
            title: m.title,
            department: m.department,
            email: m.email,
            level: m.level,
          }))
      : [];

    const permCodes = seat?.permissions
      ? seat.permissions
      : advisor?.permissions
        ? advisor.permissions.filter((p) => p === "finance.view")
        : [];

    const isCeoViewer =
      viewer.roles.includes("super_admin") || viewer.hierarchyLevel === 1;
    const canSendEmail =
      !viewer.isAdvisor &&
      (isCeoViewer || viewer.hierarchyLevel === 2 || viewer.hierarchyLevel === 3);

    return NextResponse.json({
      profile: {
        id: dbUser.id,
        fullName: dbUser.full_name,
        email: dbUser.email,
        phone: dbUser.phone || "",
        birthday: String(prefs.date_of_birth || ""),
        location: String(prefs.location || ""),
        preferredContactMethod: String(prefs.preferred_contact_method || ""),
        timezone: dbUser.timezone || "UTC",
        preferredLanguage: dbUser.preferred_language || "en",
        status: dbUser.status,
        emailVerified: Boolean(dbUser.email_verified),
        isInternal,
        isAdvisor: Boolean(advisor && !seat),
        isSelf: viewer.id === dbUser.id,
        level: seat?.level ?? (advisor ? null : isInternal ? 4 : 5),
        designation:
          seat?.title ??
          advisor?.title ??
          (roleSlugs.includes("super_admin")
            ? "CEO"
            : roleSlugs.includes("operator")
              ? "Aviation Operator"
              : roleSlugs.includes("professional")
                ? "Aviation Professional"
                : "Team Member"),
        department:
          seat?.department ??
          (advisor
            ? "Advisory Board"
            : roleSlugs.includes("operator")
              ? "External Operator"
              : roleSlugs.includes("professional")
                ? "Marketplace Crew"
                : "Operations"),
        specialty: advisor?.specialty || null,
        termEndDate: advisor?.termEndDate || null,
        reportsToEmail: seat?.reportsTo ?? (advisor ? "ceo@aestrajets.com" : null),
        reportsToTitle: manager?.title ?? (advisor ? "CEO" : null),
        reportsToUserId: manager?.userId ?? null,
        directReports,
        permissions: permCodes.map((code) => ({
          code,
          description: permMap.get(code)?.description || code,
        })),
        canMessage: isInternal && viewer.id !== dbUser.id,
        canEmail: canSendEmail && viewer.id !== dbUser.id,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
