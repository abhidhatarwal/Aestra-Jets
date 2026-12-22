import { NextResponse } from "next/server";
import { requireAuth, requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { createPaymentOrder, getPaymentGatewayStatus } from "@/lib/payments/gateway";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";
import type { CurrencyCode, PaymentProvider } from "@/types";

export async function GET() {
  try {
    const user = await requireAuth();
    const sb = getSupabaseAdmin();
    const gatewayStatus = getPaymentGatewayStatus();

    if (user.roles.includes("super_admin") || user.roles.includes("admin_staff")) {
      if (
        !user.roles.includes("super_admin") &&
        !user.permissions.includes("finance.view") &&
        !user.permissions.includes("finance.manage")
      ) {
        return NextResponse.json({ error: "Financial oversight permission required." }, { status: 403 });
      }
      const [pRes, iRes, poRes] = await Promise.all([
        sb.from("payments").select("*, bookings(booking_reference), operator_organisations(company_name)").order("created_at", { ascending: false }),
        sb.from("invoices").select("*, bookings(booking_reference), operator_organisations(company_name)").order("created_at", { ascending: false }),
        sb.from("payouts").select("*, bookings(booking_reference), professional_profiles(users(full_name))").order("created_at", { ascending: false }),
      ]);
      return NextResponse.json({
        gatewayStatus,
        payments: (pRes.data || []).map((x: Record<string, unknown>) => ({ ...x, booking_reference: (x.bookings as { booking_reference?: string } | null)?.booking_reference || "", company_name: (x.operator_organisations as { company_name?: string } | null)?.company_name || "" })),
        invoices: (iRes.data || []).map((x: Record<string, unknown>) => ({ ...x, booking_reference: (x.bookings as { booking_reference?: string } | null)?.booking_reference || "", company_name: (x.operator_organisations as { company_name?: string } | null)?.company_name || "" })),
        payouts: (poRes.data || []).map((x: Record<string, unknown>) => ({ ...x, booking_reference: (x.bookings as { booking_reference?: string } | null)?.booking_reference || "", professional_name: ((x.professional_profiles as { users?: { full_name?: string } } | null)?.users?.full_name) || "" })),
      });
    }

    if (user.primaryRole === "operator" && user.organisationId) {
      const [pRes, iRes] = await Promise.all([
        sb.from("payments").select("*, bookings(booking_reference)").eq("organisation_id", user.organisationId).order("created_at", { ascending: false }),
        sb.from("invoices").select("*, bookings(booking_reference)").eq("organisation_id", user.organisationId).order("created_at", { ascending: false }),
      ]);
      return NextResponse.json({
        gatewayStatus,
        payments: (pRes.data || []).map((x: Record<string, unknown>) => ({ ...x, booking_reference: (x.bookings as { booking_reference?: string } | null)?.booking_reference || "" })),
        invoices: (iRes.data || []).map((x: Record<string, unknown>) => ({ ...x, booking_reference: (x.bookings as { booking_reference?: string } | null)?.booking_reference || "" })),
        payouts: [],
      });
    }

    if (user.primaryRole === "professional" && user.professionalProfileId) {
      const { data } = await sb.from("payouts").select("*, bookings(booking_reference, operator_organisations(company_name))").eq("professional_id", user.professionalProfileId).order("created_at", { ascending: false });
      return NextResponse.json({
        gatewayStatus,
        payments: [],
        invoices: [],
        payouts: (data || []).map((x: Record<string, unknown>) => {
          const b = x.bookings as { booking_reference?: string; operator_organisations?: { company_name?: string } } | null;
          return { ...x, booking_reference: b?.booking_reference || "", company_name: b?.operator_organisations?.company_name || "" };
        }),
      });
    }

    return NextResponse.json({ gatewayStatus, payments: [], invoices: [], payouts: [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["operator"]);
    if (!user.organisationId) return NextResponse.json({ error: "Organisation required." }, { status: 400 });
    const body = await req.json();
    const bookingId = String(body.bookingId || "");
    const provider = (body.provider || "development_sandbox") as PaymentProvider;

    const sb = getSupabaseAdmin();
    const { data: booking } = await sb
      .from("bookings")
      .select("*, booking_terms(*)")
      .eq("id", bookingId)
      .eq("organisation_id", user.organisationId)
      .maybeSingle();
    if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

    const bt = Array.isArray(booking.booking_terms) ? booking.booking_terms[0] : booking.booking_terms;
    const amount = Number(bt?.total_operator_payable || 0);
    const currency = (bt?.currency || "USD") as CurrencyCode;

    const order = await createPaymentOrder({
      bookingId,
      bookingReference: String(booking.booking_reference),
      amount,
      currency,
      provider,
      customerEmail: user.email,
    });

    const { data, error } = await sb.from("payments").insert({
      booking_id: bookingId,
      organisation_id: user.organisationId,
      provider: order.provider,
      provider_order_id: order.providerOrderId,
      currency,
      amount,
      platform_fee_amount: Number(bt?.platform_fee_amount || 0),
      status: order.status,
      is_test_mode: order.isTestMode,
      webhook_confirmed: false,
    }).select("id").single();

    if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
    await logAudit({ actorUserId: user.id, action: "payment.order_initiated", entityType: "payment", entityId: data?.id });
    return NextResponse.json({ ok: true, id: data?.id, status: order.status, isTestMode: order.isTestMode, providerOrderId: order.providerOrderId, message: order.checkoutMessage });
  } catch (err) {
    return handleApiError(err);
  }
}
