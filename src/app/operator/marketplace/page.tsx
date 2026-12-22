"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { PROFESSIONAL_CATEGORY_LABELS, type ProfessionalCategory } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Search, Bookmark, ShieldCheck, Send, AlertCircle } from "lucide-react";

interface ProCard {
  id: string;
  fullName: string;
  category: string;
  headline: string | null;
  currentLocation: string | null;
  availabilityStatus: string;
  verificationStatus: string;
  totalFlightHours: number;
  picHours: number;
  totalExperienceYears: number;
  expectedDailyRate?: number | null;
  expectedCurrency?: string;
  restricted?: boolean;
  aircraftRatings: Array<{ manufacturer: string; model: string; isCurrent: boolean }>;
  match?: {
    score: number;
    tier: string;
    mandatoryMet: boolean;
    missingMandatory: string[];
    explanation: string[];
  } | null;
}

export default function OperatorMarketplacePage() {
  const [pros, setPros] = useState<ProCard[]>([]);
  const [requirements, setRequirements] = useState<Array<Record<string, unknown>>>([]);
  const [operatorVerified, setOperatorVerified] = useState(true);
  const [filters, setFilters] = useState({
    q: "",
    category: "",
    aircraft: "",
    location: "",
    minTotalHours: "",
    requirementId: "",
  });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [bookingModal, setBookingModal] = useState<ProCard | null>(null);
  const [bookingForm, setBookingForm] = useState({
    startDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
    reportingLocation: "Dubai (OMDW)",
    agreedRateAmount: 1500,
    currency: "USD",
    aircraftSummary: "",
  });

  const search = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const res = await fetch(`/api/marketplace/professionals?${params.toString()}`);
    const d = await res.json();
    setPros(d.professionals || []);
    setOperatorVerified(Boolean(d.operatorVerified));
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    fetch("/api/requirements")
      .then((r) => r.json())
      .then((d) => setRequirements(d.requirements || []));
  }, []);

  useEffect(() => {
    search();
  }, [search]);

  async function savePro(id: string) {
    const res = await fetch("/api/marketplace/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ professionalId: id }),
    });
    if (res.ok) setToast("Added to your organisation shortlist.");
  }

  async function invitePro(proId: string) {
    if (!filters.requirementId) {
      setToast("Select a Crew Requirement above to send a tailored invitation.");
      return;
    }
    const res = await fetch("/api/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirementId: filters.requirementId, professionalId: proId }),
    });
    const out = await res.json();
    setToast(res.ok ? "Invitation dispatched to professional." : out.error);
  }

  async function createBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingModal) return;
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        professionalId: bookingModal.id,
        requirementId: filters.requirementId || undefined,
        ...bookingForm,
        agreedRateAmount: Number(bookingForm.agreedRateAmount),
      }),
    });
    const out = await res.json();
    if (!res.ok) setToast(out.error);
    else {
      setToast(`Booking ${out.bookingReference} created in Terms Review stage.`);
      setBookingModal(null);
    }
  }

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light">
          Find Verified Aviation Professionals
        </h1>
        <p className="text-xs text-ivory-muted mt-1">
          Transparent matching scores never override mandatory qualification, expiry, or safety checks.
        </p>
      </div>

      {!operatorVerified && (
        <div className="border border-gold-antique/40 bg-gold-antique/10 p-4 rounded-[2px] text-xs text-gold-champagne flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          Restricted Preview: Full compensation details and direct booking require approved organisation verification.
        </div>
      )}

      {toast && (
        <p className="text-xs text-gold-champagne border border-gold-antique/45 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">
          {toast}
        </p>
      )}

      {/* Search & Filter Controls */}
      <div className="aestra-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-ivory-subtle absolute left-3 top-3" />
          <input
            className="aestra-input !pl-9"
            placeholder="Search name, aircraft, keyword..."
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          />
        </div>
        <select
          className="aestra-input"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">All Categories</option>
          {Object.entries(PROFESSIONAL_CATEGORY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <input
          className="aestra-input"
          placeholder="Aircraft (e.g. G650)"
          value={filters.aircraft}
          onChange={(e) => setFilters({ ...filters, aircraft: e.target.value })}
        />
        <input
          className="aestra-input"
          placeholder="Location / Region"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
        />
        <select
          className="aestra-input"
          value={filters.requirementId}
          onChange={(e) => setFilters({ ...filters, requirementId: e.target.value })}
        >
          <option value="">Match Against Requirement</option>
          {requirements.map((r) => (
            <option key={String(r.id)} value={String(r.id)}>{String(r.title)}</option>
          ))}
        </select>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="aestra-card p-10 text-sm text-ivory-muted text-center">Searching marketplace...</div>
      ) : pros.length === 0 ? (
        <div className="aestra-card p-10 text-center text-sm text-ivory-muted">
          No verified professionals match the current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {pros.map((p) => (
            <div key={p.id} className="aestra-card p-6 flex flex-col justify-between gap-5 hover:border-gold-antique/55 transition-colors">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic">
                      {PROFESSIONAL_CATEGORY_LABELS[p.category as ProfessionalCategory] || p.category}
                    </p>
                    <h2 className="font-serif text-2xl text-ivory mt-1 flex items-center gap-2">
                      {p.fullName}
                      {p.verificationStatus === "approved" && (
                        <ShieldCheck className="w-4 h-4 text-gold-champagne" />
                      )}
                    </h2>
                    <p className="text-xs text-ivory-muted mt-0.5">{p.headline || "Verified Aviation Professional"}</p>
                  </div>
                  <StatusBadge status={p.availabilityStatus} />
                </div>

                <div className="flex flex-wrap gap-2">
                  {p.aircraftRatings.map((a, i) => (
                    <span key={i} className="px-2.5 py-1 text-[11px] bg-forest-deep border border-border-subtle text-ivory rounded-[2px]">
                      {a.manufacturer} {a.model} {a.isCurrent ? "• Current" : ""}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
                  <div className="bg-forest-deep/70 p-2.5 rounded-[2px] border border-border-subtle">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-ivory-subtle">Base</p>
                    <p className="text-ivory mt-0.5 truncate">{p.currentLocation || "—"}</p>
                  </div>
                  <div className="bg-forest-deep/70 p-2.5 rounded-[2px] border border-border-subtle">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-ivory-subtle">Experience</p>
                    <p className="text-ivory mt-0.5 tabular-nums">
                      {p.totalFlightHours > 0 ? `${p.totalFlightHours.toLocaleString()} hrs` : `${p.totalExperienceYears} yrs`}
                    </p>
                  </div>
                  <div className="bg-forest-deep/70 p-2.5 rounded-[2px] border border-border-subtle">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-ivory-subtle">Ind. Rate</p>
                    <p className="text-gold-champagne mt-0.5 tabular-nums">
                      {p.restricted
                        ? "Verify Org"
                        : p.expectedDailyRate
                          ? formatCurrency(p.expectedDailyRate, p.expectedCurrency)
                          : "On Request"}
                    </p>
                  </div>
                </div>

                {p.match && (
                  <div className={`p-3.5 border rounded-[2px] text-xs space-y-1.5 ${p.match.mandatoryMet ? "border-gold-antique/45 bg-gold-antique/10" : "border-red-800/50 bg-red-950/30"}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ivory tabular-nums">
                        Match Score: {p.match.score}%
                      </span>
                      <StatusBadge status={p.match.tier} />
                    </div>
                    {!p.match.mandatoryMet && (
                      <p className="text-red-200">
                        Mandatory check(s): {p.match.missingMandatory.join(" · ")}
                      </p>
                    )}
                    <p className="text-ivory-muted">{p.match.explanation.slice(0, 2).join(" · ")}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border-subtle">
                <button type="button" onClick={() => savePro(p.id)} className="aestra-btn-secondary !py-2 !px-3">
                  <Bookmark className="w-3.5 h-3.5" /> Shortlist
                </button>
                {operatorVerified && (
                  <>
                    <button type="button" onClick={() => invitePro(p.id)} className="aestra-btn-secondary !py-2 !px-3">
                      <Send className="w-3.5 h-3.5" /> Invite
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBookingModal(p);
                        setBookingForm({
                          ...bookingForm,
                          agreedRateAmount: p.expectedDailyRate || 1500,
                          currency: p.expectedCurrency || "USD",
                          aircraftSummary: p.aircraftRatings[0] ? `${p.aircraftRatings[0].manufacturer} ${p.aircraftRatings[0].model}` : "",
                        });
                      }}
                      className="aestra-btn-primary !py-2 !px-4 ml-auto"
                    >
                      Propose Booking
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Proposal Modal */}
      {bookingModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form onSubmit={createBooking} className="w-full max-w-lg luxury-frame bg-emerald-dark p-7 space-y-4">
            <h3 className="font-serif text-2xl text-ivory">Propose Booking — {bookingModal.fullName}</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="aestra-label">Start Date</label>
                <input type="date" required className="aestra-input" value={bookingForm.startDate} onChange={(e) => setBookingForm({ ...bookingForm, startDate: e.target.value })} />
              </div>
              <div>
                <label className="aestra-label">End Date</label>
                <input type="date" required className="aestra-input" value={bookingForm.endDate} onChange={(e) => setBookingForm({ ...bookingForm, endDate: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="aestra-label">Reporting Location</label>
              <input required className="aestra-input" value={bookingForm.reportingLocation} onChange={(e) => setBookingForm({ ...bookingForm, reportingLocation: e.target.value })} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="aestra-label">Agreed Compensation</label>
                <input type="number" required className="aestra-input tabular-nums" value={bookingForm.agreedRateAmount} onChange={(e) => setBookingForm({ ...bookingForm, agreedRateAmount: Number(e.target.value) })} />
              </div>
              <div>
                <label className="aestra-label">Currency</label>
                <select className="aestra-input" value={bookingForm.currency} onChange={(e) => setBookingForm({ ...bookingForm, currency: e.target.value })}>
                  <option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="INR">INR</option><option value="AED">AED</option>
                </select>
              </div>
            </div>
            <div>
              <label className="aestra-label">Aircraft Summary</label>
              <input className="aestra-input" value={bookingForm.aircraftSummary} onChange={(e) => setBookingForm({ ...bookingForm, aircraftSummary: e.target.value })} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setBookingModal(null)} className="aestra-btn-secondary !py-2">Cancel</button>
              <button type="submit" className="aestra-btn-primary !py-2">Create Booking Proposal</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
