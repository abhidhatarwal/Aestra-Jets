"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { Plus, Trash2, Send } from "lucide-react";

export default function ProfessionalProfilePage() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [form, setForm] = useState({
    category: "captain",
    headline: "",
    bio: "",
    nationality: "",
    countryOfResidence: "",
    currentLocation: "",
    availabilityStatus: "available",
    availableFromDate: "",
    expectedDailyRate: "",
    expectedCurrency: "USD",
    totalFlightHours: 0,
    picHours: 0,
    sicHours: 0,
    multiEngineHours: 0,
    instrumentHours: 0,
    totalExperienceYears: 0,
    profileVisibility: "verified_operators",
  });
  const [rating, setRating] = useState({ manufacturer: "", model: "", typeRatingCode: "", picOnTypeHours: 0, totalOnTypeHours: 0 });
  const [qual, setQual] = useState({ licenceType: "ATPL (Aeroplanes)", licenceNumber: "", issuingAuthority: "", licenceCountry: "", expiryDate: "", medicalClass: "Class 1", medicalValidUntil: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/professional/profile");
    const d = await res.json();
    setData(d);
    if (d.profile) {
      const p = d.profile;
      setForm({
        category: p.category || "captain",
        headline: p.headline || "",
        bio: p.bio || "",
        nationality: p.nationality || "",
        countryOfResidence: p.country_of_residence || "",
        currentLocation: p.current_location || "",
        availabilityStatus: p.availability_status || "available",
        availableFromDate: p.available_from_date || "",
        expectedDailyRate: p.expected_daily_rate ?? "",
        expectedCurrency: p.expected_currency || "USD",
        totalFlightHours: Number(p.total_flight_hours || 0),
        picHours: Number(p.pic_hours || 0),
        sicHours: Number(p.sic_hours || 0),
        multiEngineHours: Number(p.multi_engine_hours || 0),
        instrumentHours: Number(p.instrument_hours || 0),
        totalExperienceYears: Number(p.total_experience_years || 0),
        profileVisibility: p.profile_visibility || "verified_operators",
      });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isPilot = ["captain", "first_officer", "second_officer", "flight_instructor"].includes(form.category);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    const res = await fetch("/api/professional/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        expectedDailyRate: form.expectedDailyRate === "" ? null : Number(form.expectedDailyRate),
        totalFlightHours: Number(form.totalFlightHours),
        picHours: Number(form.picHours),
        sicHours: Number(form.sicHours),
        multiEngineHours: Number(form.multiEngineHours),
        instrumentHours: Number(form.instrumentHours),
        totalExperienceYears: Number(form.totalExperienceYears),
      }),
    });
    const out = await res.json();
    setSaving(false);
    if (!res.ok) setErr(out.error || "Save failed.");
    else {
      setMsg(`Profile saved. Completion: ${out.profileCompletionPct}%.`);
      load();
    }
  }

  async function addRating(e: React.FormEvent) {
    e.preventDefault();
    if (!rating.manufacturer || !rating.model) return;
    await fetch("/api/professional/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_rating", ...rating }),
    });
    setRating({ manufacturer: "", model: "", typeRatingCode: "", picOnTypeHours: 0, totalOnTypeHours: 0 });
    load();
  }

  async function addQualification(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/professional/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_qualification", qualificationType: isPilot ? "pilot_licence" : "cabin_qualification", ...qual }),
    });
    setQual({ ...qual, licenceNumber: "", issuingAuthority: "", licenceCountry: "" });
    load();
  }

  async function submitForReview() {
    setErr("");
    setMsg("");
    const res = await fetch("/api/professional/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "submit_for_review" }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else {
      setMsg("Submitted! Your profile is now in the human verification queue.");
      load();
    }
  }

  const profile = data?.profile as Record<string, unknown> | undefined;
  const ratings = (data?.aircraftRatings as Array<Record<string, unknown>>) || [];
  const qualifications = (data?.qualifications as Array<Record<string, unknown>>) || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ivory">My Profile & Onboarding</h1>
          <div className="flex items-center gap-3 mt-2">
            {profile && <StatusBadge status={String(profile.verification_status)} />}
            <span className="text-xs text-ivory-muted tabular-nums">
              Completion: {String(profile?.profile_completion_pct ?? 0)}%
            </span>
          </div>
        </div>
        <button type="button" onClick={submitForReview} className="aestra-btn-primary">
          <Send className="w-4 h-4" /> Submit for Verification Review
        </button>
      </div>

      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2.5 rounded-[2px]">{err}</p>}

      <form onSubmit={saveProfile} className="aestra-card p-6 sm:p-8 space-y-6">
        <h2 className="font-serif text-2xl text-ivory border-b border-border-subtle pb-3">
          Personal, Category & Availability Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="aestra-label">Category</label>
            <select className="aestra-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="captain">Captain</option>
              <option value="first_officer">First Officer</option>
              <option value="second_officer">Second Officer</option>
              <option value="senior_cabin_crew">Senior Cabin Crew</option>
              <option value="cabin_crew">Cabin Crew</option>
              <option value="flight_instructor">Flight Instructor</option>
              <option value="other">Other Aviation Specialist</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="aestra-label">Professional Headline</label>
            <input className="aestra-input" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="e.g. Ultra-Long-Range Captain | Gulfstream G650 / G550" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="aestra-label">Nationality</label>
            <input className="aestra-input" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Country of Residence</label>
            <input className="aestra-input" value={form.countryOfResidence} onChange={(e) => setForm({ ...form, countryOfResidence: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Current Base / Location</label>
            <input className="aestra-input" value={form.currentLocation} onChange={(e) => setForm({ ...form, currentLocation: e.target.value })} placeholder="Dubai, UAE" />
          </div>
        </div>

        <div>
          <label className="aestra-label">Professional Summary</label>
          <textarea rows={3} className="aestra-input" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>

        {isPilot ? (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-2">
            <div>
              <label className="aestra-label">Total Hours</label>
              <input type="number" className="aestra-input tabular-nums" value={form.totalFlightHours} onChange={(e) => setForm({ ...form, totalFlightHours: Number(e.target.value) })} />
            </div>
            <div>
              <label className="aestra-label">PIC Hours</label>
              <input type="number" className="aestra-input tabular-nums" value={form.picHours} onChange={(e) => setForm({ ...form, picHours: Number(e.target.value) })} />
            </div>
            <div>
              <label className="aestra-label">SIC Hours</label>
              <input type="number" className="aestra-input tabular-nums" value={form.sicHours} onChange={(e) => setForm({ ...form, sicHours: Number(e.target.value) })} />
            </div>
            <div>
              <label className="aestra-label">Multi-Engine</label>
              <input type="number" className="aestra-input tabular-nums" value={form.multiEngineHours} onChange={(e) => setForm({ ...form, multiEngineHours: Number(e.target.value) })} />
            </div>
            <div>
              <label className="aestra-label">Instrument</label>
              <input type="number" className="aestra-input tabular-nums" value={form.instrumentHours} onChange={(e) => setForm({ ...form, instrumentHours: Number(e.target.value) })} />
            </div>
          </div>
        ) : (
          <div className="max-w-xs">
            <label className="aestra-label">Total Aviation Experience (Years)</label>
            <input type="number" step="0.5" className="aestra-input tabular-nums" value={form.totalExperienceYears} onChange={(e) => setForm({ ...form, totalExperienceYears: Number(e.target.value) })} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
          <div>
            <label className="aestra-label">Availability</label>
            <select className="aestra-input" value={form.availabilityStatus} onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}>
              <option value="available">Available Now</option>
              <option value="available_from_date">Available From Date</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
          <div>
            <label className="aestra-label">Expected Daily Rate</label>
            <input type="number" className="aestra-input tabular-nums" value={form.expectedDailyRate} onChange={(e) => setForm({ ...form, expectedDailyRate: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Currency</label>
            <select className="aestra-input" value={form.expectedCurrency} onChange={(e) => setForm({ ...form, expectedCurrency: e.target.value })}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
              <option value="AED">AED</option>
            </select>
          </div>
          <div>
            <label className="aestra-label">Profile Visibility</label>
            <select className="aestra-input" value={form.profileVisibility} onChange={(e) => setForm({ ...form, profileVisibility: e.target.value })}>
              <option value="verified_operators">Verified Operators Only</option>
              <option value="hidden">Hidden from Search</option>
            </select>
          </div>
        </div>

        <button type="submit" disabled={saving} className="aestra-btn-primary">
          {saving ? "Saving..." : "Save Profile Changes"}
        </button>
      </form>

      {/* Aircraft Type Ratings */}
      <div className="aestra-card p-6 sm:p-8 space-y-5">
        <h2 className="font-serif text-2xl text-ivory">Aircraft Type Ratings / Experience</h2>
        {ratings.length > 0 && (
          <div className="divide-y divide-border-subtle">
            {ratings.map((r) => (
              <div key={String(r.id)} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div>
                  <span className="text-ivory font-medium">{String(r.manufacturer)} {String(r.model)}</span>
                  <span className="text-ivory-muted text-xs ml-3">{String(r.type_rating_code || "")} · {Number(r.total_on_type_hours || 0)} hrs</span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/professional/profile", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "delete_rating", id: r.id }),
                    });
                    load();
                  }}
                  className="text-ivory-subtle hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={addRating} className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
          <input className="aestra-input" placeholder="Manufacturer (e.g. Gulfstream)" value={rating.manufacturer} onChange={(e) => setRating({ ...rating, manufacturer: e.target.value })} />
          <input className="aestra-input" placeholder="Model (e.g. G650)" value={rating.model} onChange={(e) => setRating({ ...rating, model: e.target.value })} />
          <input className="aestra-input" placeholder="Rating Code" value={rating.typeRatingCode} onChange={(e) => setRating({ ...rating, typeRatingCode: e.target.value })} />
          <input type="number" className="aestra-input tabular-nums" placeholder="Total hrs on type" value={rating.totalOnTypeHours || ""} onChange={(e) => setRating({ ...rating, totalOnTypeHours: Number(e.target.value) })} />
          <button type="submit" className="aestra-btn-secondary !py-2"><Plus className="w-4 h-4" /> Add Rating</button>
        </form>
      </div>

      {/* Licences & Qualifications */}
      <div className="aestra-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-serif text-2xl text-ivory">Licences & Aviation Qualifications</h2>
          <p className="text-xs text-ivory-muted mt-1">Licence numbers are stored privately and never exposed in marketplace search listings.</p>
        </div>
        {qualifications.length > 0 && (
          <div className="divide-y divide-border-subtle">
            {qualifications.map((q) => (
              <div key={String(q.id)} className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm">
                <div>
                  <span className="text-ivory font-medium">{String(q.licence_type || q.qualification_type)}</span>
                  <span className="text-ivory-muted text-xs ml-3">{String(q.issuing_authority || "")} ({String(q.licence_country || "")})</span>
                  {Boolean(q.medical_valid_until) && <span className="text-ivory-subtle text-xs ml-3">Medical valid: {String(q.medical_valid_until)}</span>}
                </div>
                <StatusBadge status={String(q.verification_status)} />
              </div>
            ))}
          </div>
        )}
        <form onSubmit={addQualification} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <input className="aestra-input" placeholder="Licence / Cert Type" value={qual.licenceType} onChange={(e) => setQual({ ...qual, licenceType: e.target.value })} />
          <input className="aestra-input" placeholder="Licence Number (Private)" value={qual.licenceNumber} onChange={(e) => setQual({ ...qual, licenceNumber: e.target.value })} />
          <input className="aestra-input" placeholder="Issuing Authority (DGCA/EASA/FAA)" value={qual.issuingAuthority} onChange={(e) => setQual({ ...qual, issuingAuthority: e.target.value })} />
          <input className="aestra-input" placeholder="Country" value={qual.licenceCountry} onChange={(e) => setQual({ ...qual, licenceCountry: e.target.value })} />
          <input type="date" className="aestra-input" title="Licence Expiry" value={qual.expiryDate} onChange={(e) => setQual({ ...qual, expiryDate: e.target.value })} />
          <input type="date" className="aestra-input" title="Medical Valid Until" value={qual.medicalValidUntil} onChange={(e) => setQual({ ...qual, medicalValidUntil: e.target.value })} />
          <button type="submit" className="aestra-btn-secondary !py-2 sm:col-span-2"><Plus className="w-4 h-4" /> Add Qualification Record</button>
        </form>
      </div>
    </div>
  );
}
