import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { createNotification, logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    await requirePermission("verifications.review");
    const sb = getSupabaseAdmin();
    const [profs, orgs, docs, hist] = await Promise.all([
      sb.from("professional_profiles").select("*, users!user_id(full_name, email)").is("deleted_at", null).order("updated_at", { ascending: false }),
      sb.from("operator_organisations").select("*, users!owner_user_id(full_name)").is("deleted_at", null).order("updated_at", { ascending: false }),
      sb.from("professional_documents").select("*, users!uploaded_by(full_name, email)").is("deleted_at", null).order("created_at", { ascending: false }),
      sb.from("document_verifications").select("*, users!reviewer_id(full_name), professional_documents(title)").order("reviewed_at", { ascending: false }).limit(40),
    ]);
    return NextResponse.json({
      professionals: (profs.data || []).map((p: Record<string, unknown>) => ({ ...p, full_name: (p.users as { full_name?: string } | null)?.full_name || "", email: (p.users as { email?: string } | null)?.email || "" })),
      operators: (orgs.data || []).map((o: Record<string, unknown>) => ({ ...o, owner_name: (o.users as { full_name?: string } | null)?.full_name || "" })),
      documents: (docs.data || []).map((d: Record<string, unknown>) => ({ ...d, uploader_name: (d.users as { full_name?: string } | null)?.full_name || "", uploader_email: (d.users as { email?: string } | null)?.email || "" })),
      history: (hist.data || []).map((h: Record<string, unknown>) => ({ ...h, reviewer_name: (h.users as { full_name?: string } | null)?.full_name || "", document_title: (h.professional_documents as { title?: string } | null)?.title || "" })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const reviewer = await requirePermission("verifications.review");
    const body = await req.json();
    const targetType = String(body.targetType || "");
    const targetId = String(body.targetId || "");
    const status = String(body.status || "");
    const notes = body.notes ? String(body.notes) : null;
    const rejectionReason = body.rejectionReason ? String(body.rejectionReason) : null;
    const sb = getSupabaseAdmin();
    const ts = new Date().toISOString();

    if (targetType === "document") {
      if (!["under_review", "verified", "rejected", "expired", "reverification_required"].includes(status)) {
        return NextResponse.json({ error: "Invalid document verification status." }, { status: 400 });
      }
      const { data: doc } = await sb.from("professional_documents").select("*").eq("id", targetId).maybeSingle();
      if (!doc) return NextResponse.json({ error: "Document not found." }, { status: 404 });

      await sb.from("professional_documents").update({
        status,
        rejection_reason: status === "rejected" ? rejectionReason : null,
        expiry_date: body.expiryDate || doc.expiry_date || null,
      }).eq("id", targetId);

      await sb.from("document_verifications").insert({
        document_id: targetId,
        reviewer_id: reviewer.id,
        previous_status: doc.status,
        new_status: status,
        rejection_reason: rejectionReason,
        internal_notes: notes,
        verified_expiry_date: body.expiryDate || doc.expiry_date || null,
        authority_check_method: "manual_review",
      });

      await createNotification({ userId: doc.uploaded_by, category: "verification", title: `Document ${status.replace(/_/g, " ")}: ${doc.title}`, message: status === "rejected" ? `Reason: ${rejectionReason || "Upload replacement."}` : `Status updated to ${status}.`, linkUrl: "/professional/documents" });
      await logAudit({ actorUserId: reviewer.id, action: `document.${status}`, entityType: "professional_document", entityId: targetId, beforeState: { status: doc.status }, afterState: { status } });
      return NextResponse.json({ ok: true, status });
    }

    if (targetType === "professional") {
      const { data: prof } = await sb.from("professional_profiles").select("id, user_id, verification_status").eq("id", targetId).maybeSingle();
      if (!prof) return NextResponse.json({ error: "Profile not found." }, { status: 404 });
      await sb.from("professional_profiles").update({
        verification_status: status,
        verification_notes: notes || rejectionReason,
        verified_at: status === "approved" ? ts : null,
        verified_by: status === "approved" ? reviewer.id : null,
      }).eq("id", targetId);
      await createNotification({ userId: prof.user_id, category: "verification", title: `Profile Verification: ${status.replace(/_/g, " ")}`, message: notes || rejectionReason || `Status updated to ${status}.`, linkUrl: "/professional" });
      await logAudit({ actorUserId: reviewer.id, action: `professional.verification_${status}`, entityType: "professional_profile", entityId: targetId });
      return NextResponse.json({ ok: true, status });
    }

    if (targetType === "operator") {
      const { data: org } = await sb.from("operator_organisations").select("id, owner_user_id, company_name").eq("id", targetId).maybeSingle();
      if (!org) return NextResponse.json({ error: "Organisation not found." }, { status: 404 });
      await sb.from("operator_organisations").update({
        verification_status: status,
        verification_notes: notes || rejectionReason,
        verified_at: status === "approved" ? ts : null,
        verified_by: status === "approved" ? reviewer.id : null,
      }).eq("id", targetId);
      await createNotification({ userId: org.owner_user_id, category: "verification", title: `Organisation Verification: ${status.replace(/_/g, " ")}`, message: status === "approved" ? `${org.company_name} is now approved for full marketplace access.` : notes || rejectionReason || `Status updated to ${status}.`, linkUrl: "/operator" });
      await logAudit({ actorUserId: reviewer.id, action: `operator.verification_${status}`, entityType: "operator_organisation", entityId: targetId });
      return NextResponse.json({ ok: true, status });
    }

    return NextResponse.json({ error: "Unsupported targetType." }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}
