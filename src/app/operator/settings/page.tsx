"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { Send } from "lucide-react";

export default function OperatorSettingsPage() {
  const [org, setOrg] = useState<Record<string, unknown> | null>(null);
  const [form, setForm] = useState({
    companyName: "",
    registrationNumber: "",
    organisationType: "charter_operator",
    country: "",
    officeAddress: "",
    website: "",
    companyEmail: "",
    authorisedRepresentative: "",
    contactNumber: "",
    aocNumber: "",
    taxIdentifier: "",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/operator/organisation");
    const d = await res.json();
    if (d.organisation) {
      const o = d.organisation;
      setOrg(o);
      setForm({
        companyName: o.company_name || "",
        registrationNumber: o.registration_number || "",
        organisationType: o.organisation_type || "charter_operator",
        country: o.country || "",
        officeAddress: o.office_address || "",
        website: o.website || "",
        companyEmail: o.company_email || "",
        authorisedRepresentative: o.authorised_representative || "",
        contactNumber: o.contact_number || "",
        aocNumber: o.aoc_number || "",
        taxIdentifier: o.tax_identifier || "",
      });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    const res = await fetch("/api/operator/organisation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else {
      setMsg("Organisation profile saved.");
      load();
    }
  }

  async function submitVerification() {
    const res = await fetch("/api/operator/organisation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "submit_for_verification" }),
    });
    if (res.ok) {
      setMsg("Organisation submitted for verification review.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ivory">Organisation Settings</h1>
          <div className="mt-2">{org && <StatusBadge status={String(org.verification_status)} />}</div>
        </div>
        {org?.verification_status !== "approved" && (
          <button type="button" onClick={submitVerification} className="aestra-btn-primary">
            <Send className="w-4 h-4" /> Submit Organisation for Verification
          </button>
        )}
      </div>

      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2.5 rounded-[2px]">{err}</p>}

      <form onSubmit={save} className="aestra-card p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="aestra-label">Company Name *</label>
            <input required className="aestra-input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Organisation Type</label>
            <select className="aestra-input" value={form.organisationType} onChange={(e) => setForm({ ...form, organisationType: e.target.value })}>
              <option value="charter_operator">Charter Operator</option>
              <option value="private_aircraft_owner">Private Aircraft Owner</option>
              <option value="aircraft_management">Aircraft Management Company</option>
              <option value="corporate_flight_dept">Corporate Flight Department</option>
              <option value="fractional_ownership">Fractional Ownership</option>
              <option value="air_ambulance">Air Ambulance Operator</option>
              <option value="government_vip">Government / VIP Aviation</option>
            </select>
          </div>
          <div>
            <label className="aestra-label">Company Email *</label>
            <input type="email" required className="aestra-input" value={form.companyEmail} onChange={(e) => setForm({ ...form, companyEmail: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Authorised Representative *</label>
            <input required className="aestra-input" value={form.authorisedRepresentative} onChange={(e) => setForm({ ...form, authorisedRepresentative: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Country *</label>
            <input required className="aestra-input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">AOC / Operating Credential</label>
            <input className="aestra-input" value={form.aocNumber} onChange={(e) => setForm({ ...form, aocNumber: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Company Registration #</label>
            <input className="aestra-input" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Tax Identifier</label>
            <input className="aestra-input" value={form.taxIdentifier} onChange={(e) => setForm({ ...form, taxIdentifier: e.target.value })} />
          </div>
        </div>
        <button type="submit" className="aestra-btn-primary">Save Organisation Details</button>
      </form>
    </div>
  );
}
