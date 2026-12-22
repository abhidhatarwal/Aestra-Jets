import { NextResponse } from "next/server";
import { requireAuth, requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { calculateCommercialTotals } from "@/lib/payments/gateway";
import { generateReference } from "@/lib/utils";
import { createNotification, logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireAuth();
    const sb = getSupabaseAdmin();

    let query = sb
      .from("bookings")
      .select(
        `*, operator_organisations(company_name),
         professional_profiles(category, verification_status, users(full_name)),
         booking_terms(*),
         payments(status, created_at)`
      )
      .order("created_at", { ascending: false });

    if (user.roles.includes("super_admin") || user.roles.includes("admin_staff")) {
      // all
    } else if (user.primaryRole === "operator" && user.organisationId) {
      query = query.eq("organisation_id", user.organisationId);
    } else if (user.primaryRole === "professional" && user.professionalProfileId) {
      query = query.eq("professional_id", user.professionalProfileId);
    } else {
      return NextResponse.json({ bookings: [] });
    }

    const { data } = await query;
    const bookings = (data || []).map((b: Record<string, unknown>) => {
      const bt = Array.isArray(b.booking_terms) ? b.booking_terms[0] : b.booking_terms;
      const pays = (b.payments as Array<{ status: string; created_at: string }>) || [];
      const prof = b.professional_profiles as { category?: string; verification_status?: string; users?: { full_name?: string } } | null;
      return {
        ...b,
        company_name: (b.operator_organisations as { company_name?: string } | null)?.company_name || "",
        professional_name: prof?.users?.full_name || "Professional",
        professional_category: prof?.category || "",
        currency: bt?.currency || "USD",
        agreed_rate_amount: bt?.agreed_rate_amount || 0,
        platform_fee_amount: bt?.platform_fee_amount || 0,
        tax_amount: bt?.tax_amount || 0,
        total_operator_payable: bt?.total_operator_payable || 0,
        professional_payout_amount: bt?.professional_payout_amount || 0,
        operator_accepted_at: bt?.operator_accepted_at || null,
        professional_accepted_at: bt?.professional_accepted_at || null,
        latest_payment_status: pays.sort((a, z) => z.created_at.localeCompare(a.created_at))[0]?.status || null,
      };
    });

    return NextResponse.json({ bookings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["operator", "super_admin"]);
    if (!user.organisationId) return NextResponse.json({ error: "Organisation profile required." }, { status: 400 });
    const body = await req.json();
    const professionalId = String(body.professionalId || "");
    const startDate = String(body.startDate || "");
    const endDate = String(body.endDate || "");
    const reportingLocation = String(body.reportingLocation || "").trim();
    const agreedRateAmount = Number(body.agreedRateAmount || 0);
    const currency = String(body.currency || "USD");

    if (!professionalId || !startDate || !endDate || !reportingLocation) return NextResponse.json({ error: "Missing required booking fields." }, { status: 400 });
    if (endDate < startDate) return NextResponse.json({ error: "End date must be on or after start date." }, { status: 400 });

    const sb = getSupabaseAdmin();
    const { data: conflicts } = await sb
      .from("bookings")
      .select("booking_reference")
      .eq("professional_id", professionalId)
      .in("status", ["confirmed", "in_progress"])
      .lte("start_date", endDate)
      .gte("end_date", startDate)
      .limit(1);

    if (conflicts && conflicts.length > 0 && !body.overlapOverrideReason) {
      return NextResponse.json({ error: `Confirmed assignment conflict detected (${conflicts[0].booking_reference}).` }, { status: 409 });
    }

    const { data: cmRow } = await sb.from("system_settings").select("value_json").eq("key", "commercial_model").maybeSingle();
    const commercial = (cmRow?.value_json as { modelType: "percentage" | "fixed" | "enterprise" | "none"; percentageFee: number; fixedFee: number; taxRatePct: number }) || {
      modelType: "percentage",
      percentageFee: 0,
      fixedFee: 0,
      taxRatePct: 0,
    };
    const totals = calculateCommercialTotals({
      agreedRate: agreedRateAmount,
      feeType: commercial.modelType,
      feeValue: commercial.modelType === "percentage" ? commercial.percentageFee : commercial.fixedFee,
      taxRatePct: commercial.taxRatePct,
    });

    const { data: prof } = await sb.from("professional_profiles").select("user_id").eq("id", professionalId).maybeSingle();
    if (!prof) return NextResponse.json({ error: "Professional not found." }, { status: 404 });

    const bookingRef = generateReference("AJB");
    const ts = new Date().toISOString();
    const { data: booking, error } = await sb.from("bookings").insert({
      booking_reference: bookingRef,
      requirement_id: body.requirementId || null,
      organisation_id: user.organisationId,
      professional_id: professionalId,
      application_id: body.applicationId || null,
      start_date: startDate,
      end_date: endDate,
      reporting_location: reportingLocation,
      aircraft_summary: body.aircraftSummary || null,
      status: "terms_review",
      compliance_checks_completed: false,
      overlap_override_reason: body.overlapOverrideReason || null,
    }).select("id").single();

    if (error || !booking) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });

    await sb.from("booking_terms").insert({
      booking_id: booking.id,
      currency,
      agreed_rate_amount: totals.agreedRate,
      platform_fee_type: commercial.modelType,
      platform_fee_value: commercial.modelType === "percentage" ? commercial.percentageFee : commercial.fixedFee,
      platform_fee_amount: totals.platformFeeAmount,
      tax_amount: totals.taxAmount,
      total_operator_payable: totals.totalOperatorPayable,
      professional_payout_amount: totals.professionalPayoutAmount,
      travel_accommodation_terms: body.travelAccommodationTerms || "To be coordinated by operator.",
      special_terms: body.specialTerms || null,
      operator_accepted_at: ts,
    });

    if (body.applicationId) {
      await sb.from("applications").update({ status: "selected" }).eq("id", String(body.applicationId));
    }

    await createNotification({
      userId: prof.user_id,
      category: "booking",
      title: `Booking Proposal: ${bookingRef}`,
      message: `Please review terms for ${reportingLocation} (${startDate} to ${endDate}).`,
      linkUrl: "/professional/assignments",
    });
    await logAudit({ actorUserId: user.id, action: "booking.created", entityType: "booking", entityId: booking.id, afterState: { bookingRef, totals } });

    return NextResponse.json({ ok: true, id: booking.id, bookingReference: bookingRef, totals }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
