"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function ProfessionalAssignmentsPage() {
  const [requirements, setRequirements] = useState<Array<Record<string, unknown>>>([]);
  const [applications, setApplications] = useState<Array<Record<string, unknown>>>([]);
  const [bookings, setBookings] = useState<Array<Record<string, unknown>>>([]);
  const [invitations, setInvitations] = useState<Array<Record<string, unknown>>>([]);
  const [feedback, setFeedback] = useState("");

  const load = useCallback(async () => {
    const [r, a, b, i] = await Promise.all([
      fetch("/api/requirements").then((x) => x.json()),
      fetch("/api/applications").then((x) => x.json()),
      fetch("/api/bookings").then((x) => x.json()),
      fetch("/api/invitations").then((x) => x.json()),
    ]);
    setRequirements(r.requirements || []);
    setApplications(a.applications || []);
    setBookings(b.bookings || []);
    setInvitations(i.invitations || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function apply(reqId: string) {
    setFeedback("");
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirementId: reqId, coverNote: "Submitted via Aestra Jets Professional Portal." }),
    });
    const out = await res.json();
    setFeedback(res.ok ? `Application submitted (Match score: ${out.match?.score ?? "—"}%).` : out.error);
    load();
  }

  async function respondInvite(id: string, status: "accepted" | "declined") {
    await fetch("/api/invitations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  }

  async function acceptBookingTerms(id: string) {
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "accept_terms" }),
    });
    setFeedback("Commercial terms accepted. Awaiting final operator compliance sign-off.");
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Assignments & Opportunities</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Discover open operator requirements, respond to invitations, and manage active bookings.
        </p>
      </div>

      {feedback && (
        <p className="text-xs text-gold-champagne border border-gold-antique/45 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">
          {feedback}
        </p>
      )}

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="aestra-card p-6 space-y-4">
          <h2 className="font-serif text-2xl text-ivory">Invitations</h2>
          {invitations.map((inv) => (
            <div key={String(inv.id)} className="border border-gold-antique/30 bg-forest-deep p-4 rounded-[2px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm text-ivory font-medium">{String(inv.requirement_title)}</p>
                <p className="text-xs text-ivory-muted mt-1">{String(inv.company_name)} · {String(inv.assignment_location)} · {formatDate(String(inv.start_date))}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={String(inv.status)} />
                {inv.status === "pending" && (
                  <>
                    <button type="button" onClick={() => respondInvite(String(inv.id), "accepted")} className="aestra-btn-primary !py-1.5 !px-3">Accept</button>
                    <button type="button" onClick={() => respondInvite(String(inv.id), "declined")} className="aestra-btn-secondary !py-1.5 !px-3">Decline</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bookings */}
      <div className="aestra-card p-6 space-y-4">
        <h2 className="font-serif text-2xl text-ivory">My Bookings & Assignments</h2>
        {bookings.length === 0 ? (
          <p className="text-xs text-ivory-muted">No bookings yet.</p>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={String(b.id)} className="border border-border-subtle bg-forest-deep p-4 rounded-[2px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-ivory font-medium">{String(b.booking_reference)} · {String(b.company_name)}</p>
                  <p className="text-xs text-ivory-muted mt-1 tabular-nums">
                    {formatDate(String(b.start_date))} to {formatDate(String(b.end_date))} · {String(b.reporting_location)} · Payout: {formatCurrency(Number(b.professional_payout_amount || 0), String(b.currency || "USD"))}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={String(b.status)} />
                  {b.status === "terms_review" && !b.professional_accepted_at && (
                    <button type="button" onClick={() => acceptBookingTerms(String(b.id))} className="aestra-btn-primary !py-1.5 !px-3">
                      Accept Terms
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Open Requirements */}
      <div className="space-y-4">
        <h2 className="font-serif text-2xl text-ivory">Available Crew Requirements</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {requirements.map((r) => (
            <div key={String(r.id)} className="aestra-card p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-gold-metallic">
                    {String(r.company_name)} {r.is_urgent ? "· URGENT" : ""}
                  </p>
                  <StatusBadge status={String(r.my_application_status || r.status)} />
                </div>
                <h3 className="font-serif text-2xl text-ivory mt-2">{String(r.title)}</h3>
                <p className="text-xs text-ivory-muted mt-2 tabular-nums">
                  {String(r.aircraft_manufacturer || "")} {String(r.aircraft_model || "")} · {String(r.assignment_location)} · {formatDate(String(r.start_date))} to {formatDate(String(r.end_date))}
                </p>
                <p className="text-xs text-ivory-subtle mt-2">
                  Min Hours: {Number(r.min_total_hours || 0)} total / {Number(r.min_pic_hours || 0)} PIC · {String(r.jurisdiction || "Standard ICAO")}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
                <span className="text-sm text-gold-champagne tabular-nums">
                  {r.compensation_amount ? `${formatCurrency(Number(r.compensation_amount), String(r.compensation_currency))} / ${String(r.compensation_unit).replace("per_", "")}` : "Rate on discussion"}
                </span>
                {!r.my_application_status && (
                  <button type="button" onClick={() => apply(String(r.id))} className="aestra-btn-primary !py-2 !px-4">
                    Apply Now
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Application History */}
      {applications.length > 0 && (
        <div className="aestra-card p-6 space-y-3">
          <h2 className="font-serif text-2xl text-ivory">My Applications</h2>
          <div className="divide-y divide-border-subtle">
            {applications.map((a) => (
              <div key={String(a.id)} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="text-ivory">{String(a.requirement_title)}</p>
                  <p className="text-xs text-ivory-muted tabular-nums">{String(a.company_name)} · Match score: {a.match_score ? `${a.match_score}%` : "—"}</p>
                </div>
                <StatusBadge status={String(a.status)} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
