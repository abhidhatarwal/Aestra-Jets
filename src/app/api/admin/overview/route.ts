import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

const OVERVIEW_CACHE_TTL_MS = 30_000;

interface CachedOverview {
  currency: string;
  base: {
    totalUsers: number;
    totalProfessionals: number;
    approvedProfessionals: number;
    pendingProfessionals: number;
    totalOperators: number;
    pendingOperators: number;
    activeRequirements: number;
    activeBookings: number;
    completedAssignments: number;
    pendingDocuments: number;
    confirmedRevenue: number;
    confirmedFees: number;
    pendingPayments: number;
    openInquiries: number;
  };
  byCategory: Array<{ category: string; count: number }>;
  inquiries: Array<Record<string, unknown>>;
  expiresAt: number;
}

const metricsCache = new Map<string, CachedOverview>();

function cutoffIsoForRange(range: string): string | null {
  const days = range === "7d" ? 7 : range === "30d" ? 30 : range === "90d" ? 90 : null;
  if (!days) return null;
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

export async function GET(req: Request) {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const isCeo = user.roles.includes("super_admin") || user.hierarchyLevel === 1;
    const canSeeFinance = isCeo || user.permissions.includes("finance.view") || user.permissions.includes("finance.manage");
    const canSeeInquiries = !user.isAdvisor && (isCeo || user.hierarchyLevel === 2 || user.hierarchyLevel === 3);

    const { searchParams } = new URL(req.url);
    const rawRange = searchParams.get("range") || "all";
    const range = ["7d", "30d", "90d", "all"].includes(rawRange) ? rawRange : "all";
    const since = cutoffIsoForRange(range);

    let cached = metricsCache.get(range);
    if (!cached || Date.now() >= cached.expiresAt) {
      const sb = getSupabaseAdmin();

      let rActQ = sb.from("crew_requirements").select("id", { count: "exact", head: true }).in("status", ["published", "receiving_applications", "under_review", "shortlisted"]).is("deleted_at", null);
      let bActQ = sb.from("bookings").select("id", { count: "exact", head: true }).in("status", ["pending_confirmation", "terms_review", "checks_pending", "confirmed", "in_progress"]);
      let bDoneQ = sb.from("bookings").select("id", { count: "exact", head: true }).eq("status", "completed");
      let paidQ = sb.from("payments").select("amount, platform_fee_amount").eq("status", "succeeded").eq("webhook_confirmed", true);
      let pendPayQ = sb.from("payments").select("id", { count: "exact", head: true }).in("status", ["pending", "awaiting_gateway", "processing"]);
      let uCntQ = sb.from("users").select("id", { count: "exact", head: true }).is("deleted_at", null);

      if (since) {
        rActQ = rActQ.gte("created_at", since);
        bActQ = bActQ.gte("created_at", since);
        bDoneQ = bDoneQ.gte("created_at", since);
        paidQ = paidQ.gte("created_at", since);
        pendPayQ = pendPayQ.gte("created_at", since);
        uCntQ = uCntQ.gte("created_at", since);
      }

      const [
        uCnt, pCnt, pAppCnt, pPendCnt, oCnt, oPendCnt, rActCnt, bActCnt, bDoneCnt, dPendCnt,
        paidRes, pendPayRes, inqCnt, catRes, inqRes, commRes,
      ] = await Promise.all([
        uCntQ,
        sb.from("professional_profiles").select("id", { count: "exact", head: true }).is("deleted_at", null),
        sb.from("professional_profiles").select("id", { count: "exact", head: true }).eq("verification_status", "approved").is("deleted_at", null),
        sb.from("professional_profiles").select("id", { count: "exact", head: true }).in("verification_status", ["submitted", "under_review", "additional_info_required"]).is("deleted_at", null),
        sb.from("operator_organisations").select("id", { count: "exact", head: true }).is("deleted_at", null),
        sb.from("operator_organisations").select("id", { count: "exact", head: true }).in("verification_status", ["submitted", "under_review"]).is("deleted_at", null),
        rActQ,
        bActQ,
        bDoneQ,
        sb.from("professional_documents").select("id", { count: "exact", head: true }).in("status", ["submitted", "under_review"]).is("deleted_at", null),
        paidQ,
        pendPayQ,
        sb.from("contact_inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
        sb.from("professional_profiles").select("category").is("deleted_at", null),
        sb.from("contact_inquiries").select("id, name, email, inquiry_type, message, status, created_at").order("created_at", { ascending: false }).limit(6),
        sb.from("system_settings").select("value_json").eq("key", "commercial_model").maybeSingle(),
      ]);

      const confirmedRevenue = (paidRes.data || []).reduce((s, x) => s + Number(x.amount || 0), 0);
      const confirmedFees = (paidRes.data || []).reduce((s, x) => s + Number(x.platform_fee_amount || 0), 0);
      const catMap: Record<string, number> = {};
      for (const row of catRes.data || []) {
        catMap[row.category] = (catMap[row.category] || 0) + 1;
      }

      const commVal = (commRes.data?.value_json || {}) as { defaultCurrency?: string };
      const currency = typeof commVal.defaultCurrency === "string" && commVal.defaultCurrency.length === 3
        ? commVal.defaultCurrency.toUpperCase()
        : "USD";

      cached = {
        currency,
        base: {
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
        byCategory: Object.entries(catMap).map(([category, count]) => ({ category, count })),
        inquiries: (inqRes.data || []) as Array<Record<string, unknown>>,
        expiresAt: Date.now() + OVERVIEW_CACHE_TTL_MS,
      };
      metricsCache.set(range, cached);
    }

    return NextResponse.json(
      {
        range,
        currency: cached.currency,
        me: {
          fullName: user.fullName,
          executiveTitle: user.executiveTitle,
          hierarchyLevel: user.hierarchyLevel,
          isAdvisor: user.isAdvisor,
          roles: user.roles,
          permissions: user.permissions,
        },
        metrics: {
          ...cached.base,
          confirmedRevenue: canSeeFinance ? cached.base.confirmedRevenue : 0,
          confirmedFees: canSeeFinance ? cached.base.confirmedFees : 0,
          pendingPayments: canSeeFinance ? cached.base.pendingPayments : 0,
          openInquiries: canSeeInquiries ? cached.base.openInquiries : 0,
        },
        byCategory: cached.byCategory,
        inquiries: canSeeInquiries ? cached.inquiries : [],
      },
      {
        headers: {
          "Cache-Control": "private, max-age=15, stale-while-revalidate=60",
        },
      }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
