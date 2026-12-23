"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Download, CreditCard } from "lucide-react";

function downloadCsv(filename: string, rows: string[][]) {
  const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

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

  const exportTransactions = () => {
    downloadCsv("aestra-transactions.csv", [
      ["Booking", "Operator", "Provider", "Currency", "Amount", "Platform Fee", "Status", "Created"],
      ...data.payments.map((p) => [
        String(p.booking_reference || ""),
        String(p.company_name || ""),
        String(p.provider || ""),
        String(p.currency || ""),
        String(p.amount || 0),
        String(p.platform_fee_amount || 0),
        String(p.status || ""),
        String(p.created_at || ""),
      ]),
    ]);
  };

  const exportInvoices = () => {
    downloadCsv("aestra-invoices.csv", [
      ["Invoice #", "Booking", "Operator", "Currency", "Total", "Status", "Issued"],
      ...data.invoices.map((i) => [
        String(i.invoice_number || ""),
        String(i.booking_reference || ""),
        String(i.company_name || ""),
        String(i.currency || ""),
        String(i.total_amount || i.amount || 0),
        String(i.status || ""),
        String(i.created_at || ""),
      ]),
    ]);
  };

  const gs = data.gatewayStatus;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <h1 className="font-serif text-3xl text-ivory">Financial Oversight</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportTransactions} className="aestra-btn-secondary !py-2 !px-3.5 !text-[10px]">
            <Download className="w-3.5 h-3.5" /> Transactions CSV
          </button>
          <button type="button" onClick={exportInvoices} className="aestra-btn-secondary !py-2 !px-3.5 !text-[10px]">
            <Download className="w-3.5 h-3.5" /> Invoices CSV
          </button>
        </div>
      </div>

      {/* Gateway Configuration Status Bar */}
      {gs && (
        <div className="aestra-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-gold-metallic shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-ivory-subtle">Payment Gateways</p>
              <p className="text-sm text-ivory mt-0.5 capitalize">{gs.mode.replace(/_/g, " ")} Mode</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className={`px-3 py-1 rounded-[2px] border ${gs.stripeConfigured ? "border-gold-antique/50 bg-gold-antique/15 text-gold-champagne" : "border-border-subtle text-ivory-muted"}`}>
              Stripe: {gs.stripeConfigured ? "Configured" : "Not Configured"}
            </span>
            <span className={`px-3 py-1 rounded-[2px] border ${gs.razorpayConfigured ? "border-gold-antique/50 bg-gold-antique/15 text-gold-champagne" : "border-border-subtle text-ivory-muted"}`}>
              Razorpay: {gs.razorpayConfigured ? "Configured" : "Not Configured"}
            </span>
          </div>
        </div>
      )}

      {/* Transactions */}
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
                <td className="p-4 text-xs text-ivory-muted uppercase">{String(p.provider).replace(/_/g, " ")} {p.is_test_mode ? "(TEST)" : ""}</td>
                <td className="p-4 text-gold-champagne tabular-nums">{formatCurrency(Number(p.amount), String(p.currency))}</td>
                <td className="p-4"><StatusBadge status={String(p.status)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoices */}
      <div className="aestra-card overflow-x-auto">
        <div className="p-5 border-b border-border-subtle font-serif text-xl text-ivory">Invoices ({data.invoices.length})</div>
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
            <tr><th className="p-4">Invoice #</th><th className="p-4">Booking</th><th className="p-4">Operator</th><th className="p-4">Issued</th><th className="p-4">Total</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {data.invoices.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-xs text-ivory-muted">No invoices issued yet.</td></tr>
            ) : data.invoices.map((inv) => (
              <tr key={String(inv.id)}>
                <td className="p-4 text-ivory font-medium tabular-nums">{String(inv.invoice_number || inv.id).slice(0, 16)}</td>
                <td className="p-4 text-ivory-muted">{String(inv.booking_reference)}</td>
                <td className="p-4 text-ivory-muted">{String(inv.company_name)}</td>
                <td className="p-4 text-xs text-ivory-subtle tabular-nums">{formatDate(inv.created_at as string | null)}</td>
                <td className="p-4 text-gold-champagne tabular-nums">{formatCurrency(Number(inv.total_amount ?? inv.amount ?? 0), String(inv.currency || "USD"))}</td>
                <td className="p-4"><StatusBadge status={String(inv.status || "issued")} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Crew Payouts */}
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
