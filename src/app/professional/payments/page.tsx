"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function ProfessionalPaymentsPage() {
  const [payouts, setPayouts] = useState<Array<Record<string, unknown>>>([]);
  const [mode, setMode] = useState("development");

  useEffect(() => {
    fetch("/api/payments")
      .then((r) => r.json())
      .then((d) => {
        setPayouts(d.payouts || []);
        setMode(d.gatewayStatus?.mode || "development");
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Payments & Earnings</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Gateway Mode: <span className="text-gold-champagne uppercase tracking-[0.14em]">{mode}</span> — Payouts remain in pending state until live marketplace settlement is configured.
        </p>
      </div>
      <div className="aestra-card overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[600px]">
          <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
            <tr>
              <th className="p-4">Booking Ref</th>
              <th className="p-4">Operator</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4">Recorded</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {payouts.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-xs text-ivory-muted">No payouts recorded yet. Completed assignments generate pending settlement entries here.</td></tr>
            ) : payouts.map((po) => (
              <tr key={String(po.id)}>
                <td className="p-4 text-ivory">{String(po.booking_reference)}</td>
                <td className="p-4 text-ivory-muted">{String(po.company_name)}</td>
                <td className="p-4 text-gold-champagne tabular-nums">{formatCurrency(Number(po.amount || 0), String(po.currency || "USD"))}</td>
                <td className="p-4"><StatusBadge status={String(po.status)} /></td>
                <td className="p-4 text-xs text-ivory-subtle tabular-nums">{formatDate(String(po.created_at))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
