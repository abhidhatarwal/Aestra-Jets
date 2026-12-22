import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { generateReference } from "@/lib/utils";
import { createNotification, logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const body = await req.json();
    const action = String(body.action || "");
    const sb = getSupabaseAdmin();
    const ts = new Date().toISOString();

    const { data: booking } = await sb
      .from("bookings")
      .select("*, professional_profiles(user_id), booking_terms(*)")
      .eq("id", id)
      .maybeSingle();
    if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

    const profUserId = (booking.professional_profiles as { user_id?: string } | null)?.user_id;
    const bt = Array.isArray(booking.booking_terms) ? booking.booking_terms[0] : booking.booking_terms;
    const isAdmin = user.roles.includes("super_admin") || user.roles.includes("admin_staff");
    const isOperator = user.organisationId === booking.organisation_id;
    const isProfessional = user.professionalProfileId === booking.professional_id;
    if (!isAdmin && !isOperator && !isProfessional) return NextResponse.json({ error: "Access denied." }, { status: 403 });

    if (action === "accept_terms") {
      if (isProfessional) await sb.from("booking_terms").update({ professional_accepted_at: ts }).eq("booking_id", id);
      else if (isOperator) await sb.from("booking_terms").update({ operator_accepted_at: ts }).eq("booking_id", id);
      const { data: updated } = await sb.from("booking_terms").select("operator_accepted_at, professional_accepted_at").eq("booking_id", id).maybeSingle();
      if (updated?.operator_accepted_at && updated?.professional_accepted_at) {
        await sb.from("bookings").update({ status: "checks_pending" }).eq("id", id);
      }
      await logAudit({ actorUserId: user.id, action: "booking.terms_accepted", entityType: "booking", entityId: id });
      return NextResponse.json({ ok: true });
    }

    if (action === "confirm_booking") {
      if (!isOperator && !isAdmin) return NextResponse.json({ error: "Only authorised operator or admin can confirm." }, { status: 403 });
      const { data: conflicts } = await sb
        .from("bookings")
        .select("id")
        .eq("professional_id", booking.professional_id)
        .neq("id", id)
        .in("status", ["confirmed", "in_progress"])
        .lte("start_date", booking.end_date)
        .gte("end_date", booking.start_date)
        .limit(1);
      if (conflicts && conflicts.length > 0 && !isAdmin) {
        return NextResponse.json({ error: "Overlapping confirmed assignment exists." }, { status: 409 });
      }
      const invoiceNumber = generateReference("AJI");
      await sb.from("bookings").update({
        status: "confirmed",
        compliance_checks_completed: true,
        compliance_confirmed_by: user.id,
        compliance_confirmed_at: ts,
        confirmed_at: ts,
      }).eq("id", id);
      await sb.from("assignments").upsert({
        booking_id: id,
        professional_id: booking.professional_id,
        organisation_id: booking.organisation_id,
        start_date: booking.start_date,
        end_date: booking.end_date,
        status: "upcoming",
      }, { onConflict: "booking_id" });
      await sb.from("invoices").insert({
        invoice_number: invoiceNumber,
        booking_id: id,
        organisation_id: booking.organisation_id,
        currency: bt?.currency || "USD",
        subtotal: Number(bt?.agreed_rate_amount || 0),
        platform_fee: Number(bt?.platform_fee_amount || 0),
        tax_amount: Number(bt?.tax_amount || 0),
        total_amount: Number(bt?.total_operator_payable || 0),
        status: "issued",
        due_date: booking.start_date,
      });
      if (profUserId) {
        await createNotification({ userId: profUserId, category: "booking", title: `Booking Confirmed: ${booking.booking_reference}`, message: "Your assignment is now confirmed.", linkUrl: "/professional/assignments" });
      }
      await logAudit({ actorUserId: user.id, action: "booking.confirmed", entityType: "booking", entityId: id, afterState: { invoiceNumber } });
      return NextResponse.json({ ok: true, status: "confirmed", invoiceNumber });
    }

    if (action === "complete_assignment") {
      if (!isOperator && !isAdmin) return NextResponse.json({ error: "Only authorised operator or admin can complete." }, { status: 403 });
      await sb.from("bookings").update({ status: "completed", completed_at: ts }).eq("id", id);
      await sb.from("assignments").update({ status: "completed", operator_signoff_at: ts }).eq("booking_id", id);
      await sb.from("payouts").insert({
        booking_id: id,
        professional_id: booking.professional_id,
        provider: "development_sandbox",
        amount: Number(bt?.professional_payout_amount || bt?.agreed_rate_amount || 0),
        currency: bt?.currency || "USD",
        status: "pending_provider_config",
        is_test_mode: true,
      });
      if (profUserId) {
        await createNotification({ userId: profUserId, category: "payment", title: "Assignment Completed — Payout Pending", message: `${booking.booking_reference} completed. Payout queued pending gateway setup.`, linkUrl: "/professional/payments" });
      }
      await logAudit({ actorUserId: user.id, action: "booking.completed", entityType: "booking", entityId: id });
      return NextResponse.json({ ok: true, status: "completed" });
    }

    if (action === "cancel") {
      await sb.from("bookings").update({ status: "cancelled", cancellation_reason: body.reason || "Cancelled.", cancelled_by: user.id }).eq("id", id);
      await sb.from("assignments").update({ status: "cancelled" }).eq("booking_id", id);
      await logAudit({ actorUserId: user.id, action: "booking.cancelled", entityType: "booking", entityId: id });
      return NextResponse.json({ ok: true, status: "cancelled" });
    }

    return NextResponse.json({ error: "Unsupported booking action." }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}
