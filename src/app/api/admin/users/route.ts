import { NextResponse } from "next/server";
import { requireRoles, requirePermission, invalidateSessionCache } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const allowed =
      !user.isAdvisor &&
      (user.roles.includes("super_admin") ||
        user.permissions.includes("users.manage") ||
        user.hierarchyLevel === 1 ||
        user.hierarchyLevel === 2 ||
        user.hierarchyLevel === 3);
    if (!allowed) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }
    const { data, error } = await getSupabaseAdmin()
      .from("users")
      .select("id, email, full_name, status, email_verified, last_login_at, created_at, user_roles!user_roles_user_id_fkey(roles(slug))")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const users = (data || []).map((u: Record<string, unknown>) => {
      const links = (u.user_roles as Array<{ roles?: { slug?: string } }>) || [];
      return {
        ...u,
        role_slugs: links.map((l) => l.roles?.slug).filter(Boolean).join(", "),
      };
    });
    return NextResponse.json({ users });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requirePermission("users.manage");
    const { userId, status } = await req.json();
    if (!["active", "suspended", "deactivated"].includes(status)) return NextResponse.json({ error: "Invalid account status." }, { status: 400 });
    if (userId === admin.id && status !== "active") return NextResponse.json({ error: "You cannot suspend your own administrator account." }, { status: 400 });
    await getSupabaseAdmin().from("users").update({ status }).eq("id", String(userId));
    invalidateSessionCache(String(userId));
    await logAudit({ actorUserId: admin.id, action: `user.status_${status}`, entityType: "user", entityId: String(userId) });
    return NextResponse.json({ ok: true, status });
  } catch (err) {
    return handleApiError(err);
  }
}
