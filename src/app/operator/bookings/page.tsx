"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function OperatorBookingsPage() {
  const [bookings, setBookings] = useState<Array<Record<string, unknown>>>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/bookings");
    const d = await res.json();
    setBookings(d.bookings || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(id: string, action: string) {
    setMsg("");
    setErr("");
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else {
      setMsg(out.invoiceNumber ? `Booking confirmed. Invoice ${out.invoiceNumber} issued.` : `Updated booking status.`);
      load();
    }
  }

  async function initiatePayment(bookingId: string) {
    setMsg("");
    setErr("");
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, provider: "development_sandbox" }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else setMsg(out.message);
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Bookings & Assignments</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Full booking lifecycle with conflict protection, compliance confirmation, invoicing, and payment order initiation.
        </p>
      </div>
      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2.5 rounded-[2px]">{err}</p>}

      {bookings.length === 0 ? (
        <div className="aestra-card p-10 text-center text-xs text-ivory-muted">
          No bookings yet. Propose a booking from Find Professionals to initiate the workflow.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={String(b.id)} className="aestra-card p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic">
                    {String(b.booking_reference)} · {String(b.aircraft_summary || "Business Jet")}
                  </p>
                  <h2 className="font-serif text-2xl text-ivory mt-1">{String(b.professional_name)}</h2>
                  <p className="text-xs text-ivory-muted mt-1 tabular-nums">
                    {formatDate(String(b.start_date))} to {formatDate(String(b.end_date))} · {String(b.reporting_location)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={String(b.status)} />
                  {Boolean(b.latest_payment_status) && <StatusBadge status={String(b.latest_payment_status)} />}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-t border-b border-border-subtle py-3 tabular-nums">
                <div><span className="text-ivory-subtle block">Crew Rate</span><span className="text-ivory">{formatCurrency(Number(b.agreed_rate_amount || 0), String(b.currency || "USD"))}</span></div>
                <div><span className="text-ivory-subtle block">Platform Fee</span><span className="text-ivory">{formatCurrency(Number(b.platform_fee_amount || 0), String(b.currency || "USD"))}</span></div>
                <div><span className="text-ivory-subtle block">Tax</span><span className="text-ivory">{formatCurrency(Number(b.tax_amount || 0), String(b.currency || "USD"))}</span></div>
                <div><span className="text-ivory-subtle block">Total Payable</span><span className="text-gold-champagne font-medium">{formatCurrency(Number(b.total_operator_payable || 0), String(b.currency || "USD"))}</span></div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(b.status === "terms_review" || b.status === "checks_pending") && (
                  <button type="button" onClick={() => act(String(b.id), "confirm_booking")} className="aestra-btn-primary !py-2 !px-4">
                    Confirm Compliance & Lock Booking
                  </button>
                )}
                {b.status === "confirmed" && (
                  <>
                    <button type="button" onClick={() => initiatePayment(String(b.id))} className="aestra-btn-secondary !py-2 !px-4">
                      Initiate Payment Order (Test Mode)
                    </button>
                    <button type="button" onClick={() => act(String(b.id), "complete_assignment")} className="aestra-btn-primary !py-2 !px-4">
                      Mark Assignment Completed
                    </button>
                  </>
                )}
                {b.status !== "completed" && b.status !== "cancelled" && (
                  <button type="button" onClick={() => act(String(b.id), "cancel")} className="aestra-btn-ghost text-red-300 ml-auto">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
