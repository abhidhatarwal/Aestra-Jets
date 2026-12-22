import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    await requireRoles(["super_admin", "admin_staff"]);
    const sb = getSupabaseAdmin();

    const [
      uCnt, pCnt, pAppCnt, pPendCnt, oCnt, oPendCnt, rActCnt, bActCnt, bDoneCnt, dPendCnt,
      paidRes, pendPayRes, inqCnt, auditRes, catRes, inqRes,
    ] = await Promise.all([
      sb.from("users").select("id", { count: "exact", head: true }).is("deleted_at", null),
      sb.from("professional_profiles").select("id", { count: "exact", head: true }).is("deleted_at", null),
      sb.from("professional_profiles").select("id", { count: "exact", head: true }).eq("verification_status", "approved").is("deleted_at", null),
      sb.from("professional_profiles").select("id", { count: "exact", head: true }).in("verification_status", ["submitted", "under_review", "additional_info_required"]).is("deleted_at", null),
      sb.from("operator_organisations").select("id", { count: "exact", head: true }).is("deleted_at", null),
      sb.from("operator_organisations").select("id", { count: "exact", head: true }).in("verification_status", ["submitted", "under_review"]).is("deleted_at", null),
      sb.from("crew_requirements").select("id", { count: "exact", head: true }).in("status", ["published", "receiving_applications", "under_review", "shortlisted"]).is("deleted_at", null),
      sb.from("bookings").select("id", { count: "exact", head: true }).in("status", ["pending_confirmation", "terms_review", "checks_pending", "confirmed", "in_progress"]),
      sb.from("bookings").select("id", { count: "exact", head: true }).eq("status", "completed"),
      sb.from("professional_documents").select("id", { count: "exact", head: true }).in("status", ["submitted", "under_review"]).is("deleted_at", null),
      sb.from("payments").select("amount, platform_fee_amount").eq("status", "succeeded").eq("webhook_confirmed", true),
      sb.from("payments").select("id", { count: "exact", head: true }).in("status", ["pending", "awaiting_gateway", "processing"]),
      sb.from("contact_inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
      sb.from("audit_logs").select("*, users!actor_user_id(full_name, email)").order("created_at", { ascending: false }).limit(15),
      sb.from("professional_profiles").select("category").is("deleted_at", null),
      sb.from("contact_inquiries").select("*").order("created_at", { ascending: false }).limit(10),
    ]);

    const confirmedRevenue = (paidRes.data || []).reduce((s, x) => s + Number(x.amount || 0), 0);
    const confirmedFees = (paidRes.data || []).reduce((s, x) => s + Number(x.platform_fee_amount || 0), 0);

    const catMap: Record<string, number> = {};
    for (const row of catRes.data || []) {
      catMap[row.category] = (catMap[row.category] || 0) + 1;
    }

    return NextResponse.json({
      metrics: {
        totalUsers: uCnt.count ?? 0,
        totalProfessionals: pCnt.count ?? 0,
        approvedProfessionals: pAppCnt.count ?? 0,
        pendingProfessionals: pPendCnt.count ?? 0,
        totalOperators: oCnt.count ?? 0,
        pendingOperators: oPendCnt.count ?? 0,
        activeRequirements: rActCnt.count ?? 0,
        activeBookings: bActCnt.count ?? 0,
        completedAssignments: bDoneCnt.count ?? 0,
        pendingDocuments: dPendCnt.count ?? 0,
        confirmedRevenue,
        confirmedFees,
        pendingPayments: pendPayRes.count ?? 0,
        openInquiries: inqCnt.count ?? 0,
      },
      recentAudit: (auditRes.data || []).map((l: Record<string, unknown>) => ({
        ...l,
        actor_name: (l.users as { full_name?: string } | null)?.full_name || null,
        actor_email: (l.users as { email?: string } | null)?.email || null,
      })),
      byCategory: Object.entries(catMap).map(([category, count]) => ({ category, count })),
      inquiries: inqRes.data || [],
    });
  } catch (err) {
    return handleApiError(err);
  }
}
