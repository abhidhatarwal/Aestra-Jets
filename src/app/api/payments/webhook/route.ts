import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { verifyWebhookSignature } from "@/lib/payments/gateway";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const provider = req.headers.get("x-aestra-provider") || "stripe";
  const signature = req.headers.get("x-aestra-signature") || req.headers.get("stripe-signature");
  const secret = provider === "razorpay" ? process.env.RAZORPAY_WEBHOOK_SECRET : process.env.STRIPE_WEBHOOK_SECRET;

  if (!verifyWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid or missing webhook signature." }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody) as { orderId?: string; paymentId?: string; status?: "succeeded" | "failed" };
    if (!event.orderId || !event.status) return NextResponse.json({ error: "Malformed webhook payload." }, { status: 400 });

    const sb = getSupabaseAdmin();
    const { data: payment } = await sb.from("payments").select("id, booking_id").eq("provider_order_id", event.orderId).maybeSingle();
    if (!payment) return NextResponse.json({ error: "Payment order not found." }, { status: 404 });

    const ts = new Date().toISOString();
    await sb.from("payments").update({
      status: event.status,
      provider_payment_id: event.paymentId || null,
      webhook_confirmed: true,
      webhook_payload: event,
      paid_at: event.status === "succeeded" ? ts : null,
    }).eq("id", payment.id);

    if (event.status === "succeeded") {
      await sb.from("invoices").update({ status: "paid", paid_at: ts }).eq("booking_id", payment.booking_id);
    }
    await logAudit({ action: `payment.webhook_${event.status}`, entityType: "payment", entityId: payment.id });
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
