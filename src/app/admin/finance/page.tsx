"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatCurrency } from "@/lib/utils";

export default function AdminFinancePage() {
  const [data, setData] = useState<{
    gatewayStatus?: { mode: string; stripeConfigured: boolean; razorpayConfigured: boolean };
    payments: Array<Record<string, unknown>>;
    invoices: Array<Record<string, unknown>>;
    payouts: Array<Record<string, unknown>>;
  }>({ payments: [], invoices: [], payouts: [] });

  useEffect(() => {
    fetch("/api/payments").then((r) => r.json()).then(setData);
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Financial Oversight</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Mode: <span className="text-gold-champagne uppercase">{data.gatewayStatus?.mode || "development"}</span> · Stripe: {data.gatewayStatus?.stripeConfigured ? "Live" : "Unconfigured"} · Razorpay: {data.gatewayStatus?.razorpayConfigured ? "Live" : "Unconfigured"}.
        </p>
      </div>

      <div className="aestra-card overflow-x-auto">
        <div className="p-5 border-b border-border-subtle font-serif text-xl text-ivory">Transactions ({data.payments.length})</div>
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
            <tr><th className="p-4">Booking</th><th className="p-4">Operator</th><th className="p-4">Provider</th><th className="p-4">Amount</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {data.payments.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-xs text-ivory-muted">No payments recorded yet.</td></tr>
            ) : data.payments.map((p) => (
              <tr key={String(p.id)}>
                <td className="p-4 text-ivory">{String(p.booking_reference)}</td>
                <td className="p-4 text-ivory-muted">{String(p.company_name)}</td>
                <td className="p-4 text-xs text-ivory-muted uppercase">{String(p.provider)} {p.is_test_mode ? "(TEST)" : ""}</td>
                <td className="p-4 text-gold-champagne tabular-nums">{formatCurrency(Number(p.amount), String(p.currency))}</td>
                <td className="p-4"><StatusBadge status={String(p.status)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="aestra-card overflow-x-auto">
        <div className="p-5 border-b border-border-subtle font-serif text-xl text-ivory">Crew Payouts ({data.payouts.length})</div>
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
            <tr><th className="p-4">Booking</th><th className="p-4">Professional</th><th className="p-4">Amount</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {data.payouts.length === 0 ? (
              <tr><td colSpan={4} className="p-8 text-center text-xs text-ivory-muted">No payouts queued yet.</td></tr>
            ) : data.payouts.map((po) => (
              <tr key={String(po.id)}>
                <td className="p-4 text-ivory">{String(po.booking_reference)}</td>
                <td className="p-4 text-ivory-muted">{String(po.professional_name)}</td>
                <td className="p-4 text-gold-champagne tabular-nums">{formatCurrency(Number(po.amount), String(po.currency))}</td>
                <td className="p-4"><StatusBadge status={String(po.status)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
