import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

function canAccessEnquiries(user: {
  roles: string[];
  hierarchyLevel?: number;
  isAdvisor?: boolean;
}) {
  if (user.isAdvisor) return false;
  return (
    user.roles.includes("super_admin") ||
    user.hierarchyLevel === 1 ||
    user.hierarchyLevel === 2 ||
    user.hierarchyLevel === 3
  );
}

export async function GET() {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    if (!canAccessEnquiries(user)) {
      return NextResponse.json({ error: "Access restricted to Levels 1–3." }, { status: 403 });
    }
    const { data, error } = await getSupabaseAdmin()
      .from("contact_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
    return NextResponse.json({ inquiries: data || [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    if (!canAccessEnquiries(user)) {
      return NextResponse.json({ error: "Access restricted to Levels 1–3." }, { status: 403 });
    }
    const body = await req.json();
    const id = String(body.id || "");
    const status = String(body.status || "");
    if (!id || !["new", "replied", "resolved"].includes(status)) {
      return NextResponse.json({ error: "Valid enquiry id and status are required." }, { status: 400 });
    }
    const { error } = await getSupabaseAdmin()
      .from("contact_inquiries")
      .update({ status })
      .eq("id", id);
    if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
    await logAudit({
      actorUserId: user.id,
      action: `inquiry.${status}`,
      entityType: "contact_inquiry",
      entityId: id,
    });
    return NextResponse.json({ ok: true, status });
  } catch (err) {
    return handleApiError(err);
  }
}
