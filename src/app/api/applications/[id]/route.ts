import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { createNotification, logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const body = await req.json();
    const nextStatus = String(body.status || "");
    if (!["under_review", "shortlisted", "selected", "rejected", "withdrawn"].includes(nextStatus)) {
      return NextResponse.json({ error: "Invalid application status." }, { status: 400 });
    }

    const sb = getSupabaseAdmin();
    const { data: app } = await sb
      .from("applications")
      .select("*, crew_requirements(organisation_id, title), professional_profiles(user_id)")
      .eq("id", id)
      .maybeSingle();
    if (!app) return NextResponse.json({ error: "Application not found." }, { status: 404 });

    const reqInfo = app.crew_requirements as { organisation_id: string; title: string } | null;
    const profInfo = app.professional_profiles as { user_id: string } | null;
    const isAdmin = user.roles.includes("super_admin") || user.roles.includes("admin_staff");
    if (nextStatus === "withdrawn" && user.professionalProfileId !== app.professional_id && !isAdmin) {
      return NextResponse.json({ error: "Only the applicant may withdraw." }, { status: 403 });
    }
    if (nextStatus !== "withdrawn" && user.organisationId !== reqInfo?.organisation_id && !isAdmin) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }

    await sb.from("applications").update({
      status: nextStatus,
      rejection_reason: nextStatus === "rejected" ? body.rejectionReason || "Position filled." : null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    }).eq("id", id);

    if (profInfo?.user_id) {
      await createNotification({
        userId: profInfo.user_id,
        category: "application",
        title: `Application ${nextStatus.replace(/_/g, " ")}`,
        message: `Your application for "${reqInfo?.title || "requirement"}" is now ${nextStatus.replace(/_/g, " ")}.`,
        linkUrl: "/professional/assignments",
      });
    }
    await logAudit({ actorUserId: user.id, action: "application.status_updated", entityType: "application", entityId: id, afterState: { status: nextStatus } });
    return NextResponse.json({ ok: true, status: nextStatus });
  } catch (err) {
    return handleApiError(err);
  }
}
