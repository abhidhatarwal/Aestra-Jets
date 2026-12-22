import { NextResponse } from "next/server";
import { requireAuth, requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { createNotification, logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireAuth();
    const sb = getSupabaseAdmin();
    if (user.primaryRole === "professional" && user.professionalProfileId) {
      const { data } = await sb
        .from("invitations")
        .select("*, crew_requirements(title, start_date, end_date, assignment_location), operator_organisations(company_name)")
        .eq("professional_id", user.professionalProfileId)
        .order("created_at", { ascending: false });
      return NextResponse.json({
        invitations: (data || []).map((i: Record<string, unknown>) => ({
          ...i,
          requirement_title: (i.crew_requirements as { title?: string } | null)?.title || "",
          start_date: (i.crew_requirements as { start_date?: string } | null)?.start_date || null,
          assignment_location: (i.crew_requirements as { assignment_location?: string } | null)?.assignment_location || "",
          company_name: (i.operator_organisations as { company_name?: string } | null)?.company_name || "",
        })),
      });
    }
    if (user.primaryRole === "operator" && user.organisationId) {
      const { data } = await sb
        .from("invitations")
        .select("*, crew_requirements(title), professional_profiles(users(full_name))")
        .eq("organisation_id", user.organisationId)
        .order("created_at", { ascending: false });
      return NextResponse.json({ invitations: data || [] });
    }
    return NextResponse.json({ invitations: [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["operator"]);
    if (!user.organisationId) return NextResponse.json({ error: "Organisation required." }, { status: 400 });
    const { requirementId, professionalId, message } = await req.json();
    const sb = getSupabaseAdmin();
    const [{ data: prof }, { data: reqRow }] = await Promise.all([
      sb.from("professional_profiles").select("user_id").eq("id", professionalId).maybeSingle(),
      sb.from("crew_requirements").select("title, organisation_id").eq("id", requirementId).maybeSingle(),
    ]);
    if (!prof || !reqRow || reqRow.organisation_id !== user.organisationId) {
      return NextResponse.json({ error: "Invalid requirement or professional." }, { status: 404 });
    }
    const { data } = await sb.from("invitations").insert({
      requirement_id: requirementId,
      organisation_id: user.organisationId,
      professional_id: professionalId,
      invited_by: user.id,
      message: message || null,
      status: "pending",
    }).select("id").single();
    await createNotification({ userId: prof.user_id, category: "invitation", title: "New Assignment Invitation", message: `You were invited to review "${reqRow.title}".`, linkUrl: "/professional/assignments" });
    await logAudit({ actorUserId: user.id, action: "invitation.sent", entityType: "invitation", entityId: data?.id });
    return NextResponse.json({ ok: true, id: data?.id }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireRoles(["professional"]);
    const { id, status } = await req.json();
    const nextStatus = status === "accepted" ? "accepted" : "declined";
    const sb = getSupabaseAdmin();
    const { data: inv } = await sb.from("invitations").select("*").eq("id", id).eq("professional_id", user.professionalProfileId ?? "").maybeSingle();
    if (!inv) return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
    await sb.from("invitations").update({ status: nextStatus, responded_at: new Date().toISOString() }).eq("id", id);
    await createNotification({ userId: inv.invited_by, category: "invitation", title: `Invitation ${nextStatus}`, message: `${user.fullName} ${nextStatus} your invitation.`, linkUrl: "/operator/bookings" });
    return NextResponse.json({ ok: true, status: nextStatus });
  } catch (err) {
    return handleApiError(err);
  }
}
