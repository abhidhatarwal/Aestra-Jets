import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const { data: row } = await getSupabaseAdmin()
      .from("crew_requirements")
      .select("*, operator_organisations(company_name)")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle();
    if (!row) return NextResponse.json({ error: "Requirement not found." }, { status: 404 });
    const isAdmin = user.roles.includes("super_admin") || user.roles.includes("admin_staff");
    if (!isAdmin && user.organisationId !== row.organisation_id && !["published", "receiving_applications"].includes(String(row.status))) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }
    return NextResponse.json({ requirement: row });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const body = await req.json();
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb.from("crew_requirements").select("organisation_id, status").eq("id", id).maybeSingle();
    if (!existing) return NextResponse.json({ error: "Requirement not found." }, { status: 404 });
    const isAdmin = user.roles.includes("super_admin") || user.roles.includes("admin_staff");
    if (!isAdmin && user.organisationId !== existing.organisation_id) return NextResponse.json({ error: "Access denied." }, { status: 403 });

    const nextStatus = body.status ? String(body.status) : existing.status;
    if (nextStatus === "published" && !isAdmin) {
      const { data: org } = await sb.from("operator_organisations").select("verification_status").eq("id", existing.organisation_id).maybeSingle();
      if (org?.verification_status !== "approved") return NextResponse.json({ error: "Organisation verification is required before publishing." }, { status: 403 });
    }
    await sb.from("crew_requirements").update({ status: nextStatus }).eq("id", id);
    await logAudit({ actorUserId: user.id, action: "requirement.status_updated", entityType: "crew_requirement", entityId: id, afterState: { status: nextStatus } });
    return NextResponse.json({ ok: true, status: nextStatus });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb.from("crew_requirements").select("organisation_id").eq("id", id).maybeSingle();
    if (!existing) return NextResponse.json({ error: "Not found." }, { status: 404 });
    const isAdmin = user.roles.includes("super_admin") || user.roles.includes("admin_staff");
    if (!isAdmin && user.organisationId !== existing.organisation_id) return NextResponse.json({ error: "Access denied." }, { status: 403 });
    await sb.from("crew_requirements").update({ deleted_at: new Date().toISOString() }).eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
