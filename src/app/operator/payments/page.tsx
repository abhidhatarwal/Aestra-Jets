"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function OperatorPaymentsPage() {
  const [data, setData] = useState<{
    gatewayStatus?: { mode: string; stripeConfigured: boolean; razorpayConfigured: boolean };
    payments: Array<Record<string, unknown>>;
    invoices: Array<Record<string, unknown>>;
  }>({ payments: [], invoices: [] });

  useEffect(() => {
    fetch("/api/payments").then((r) => r.json()).then(setData);
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Payments & Invoices</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Gateway Status:{" "}
          <span className="text-gold-champagne uppercase tracking-[0.14em]">
            {data.gatewayStatus?.mode || "development"}
          </span>{" "}
          · Stripe: {data.gatewayStatus?.stripeConfigured ? "Configured" : "Not configured"} · Razorpay: {data.gatewayStatus?.razorpayConfigured ? "Configured" : "Not configured"}.
          Payments are confirmed exclusively via verified provider webhooks.
        </p>
      </div>

      <div className="aestra-card overflow-x-auto">
        <div className="px-5 py-4 border-b border-border-subtle font-serif text-xl text-ivory">Invoices</div>
        <table className="w-full text-left text-sm min-w-[640px]">
          <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
            <tr>
              <th className="p-4">Invoice #</th>
              <th className="p-4">Booking</th>
              <th className="p-4">Subtotal</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status</th>
              <th className="p-4">Issued</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {data.invoices.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-xs text-ivory-muted">Invoices are generated when bookings are confirmed.</td></tr>
            ) : data.invoices.map((inv) => (
              <tr key={String(inv.id)}>
                <td className="p-4 text-ivory font-medium">{String(inv.invoice_number)}</td>
                <td className="p-4 text-ivory-muted">{String(inv.booking_reference)}</td>
                <td className="p-4 text-ivory-muted tabular-nums">{formatCurrency(Number(inv.subtotal), String(inv.currency))}</td>
                <td className="p-4 text-gold-champagne tabular-nums">{formatCurrency(Number(inv.total_amount), String(inv.currency))}</td>
                <td className="p-4"><StatusBadge status={String(inv.status)} /></td>
                <td className="p-4 text-xs text-ivory-subtle tabular-nums">{formatDate(String(inv.issued_at))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="aestra-card overflow-x-auto">
        <div className="px-5 py-4 border-b border-border-subtle font-serif text-xl text-ivory">Payment Orders</div>
        <table className="w-full text-left text-sm min-w-[640px]">
          <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
            <tr>
              <th className="p-4">Order ID</th>
              <th className="p-4">Provider</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Webhook Verified</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {data.payments.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-xs text-ivory-muted">No payment orders initiated yet.</td></tr>
            ) : data.payments.map((p) => (
              <tr key={String(p.id)}>
                <td className="p-4 text-xs text-ivory">{String(p.provider_order_id || "—")}</td>
                <td className="p-4 text-xs text-ivory-muted uppercase">{String(p.provider)} {p.is_test_mode ? "(TEST)" : ""}</td>
                <td className="p-4 text-gold-champagne tabular-nums">{formatCurrency(Number(p.amount), String(p.currency))}</td>
                <td className="p-4 text-xs text-ivory-muted">{p.webhook_confirmed ? "Yes" : "Pending"}</td>
                <td className="p-4"><StatusBadge status={String(p.status)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
