"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function OperatorRequirementsPage() {
  const [requirements, setRequirements] = useState<Array<Record<string, unknown>>>([]);
  const [form, setForm] = useState({
    title: "",
    professionalCategory: "captain",
    requiredPosition: "PIC Captain",
    aircraftManufacturer: "Gulfstream",
    aircraftModel: "G650",
    requiredTypeRating: "",
    assignmentLocation: "",
    country: "",
    region: "Middle East",
    startDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 12 * 86400000).toISOString().slice(0, 10),
    minTotalHours: 3000,
    minPicHours: 1500,
    jurisdiction: "EASA / FAA / DGCA",
    compensationAmount: 1500,
    compensationCurrency: "USD",
    compensationUnit: "per_day",
    isUrgent: false,
    status: "published" as "draft" | "published",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/requirements");
    const d = await res.json();
    setRequirements(d.requirements || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(e: React.FormEvent, statusOverride: "draft" | "published") {
    e.preventDefault();
    setMsg("");
    setErr("");
    const res = await fetch("/api/requirements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        status: statusOverride,
        minTotalHours: Number(form.minTotalHours),
        minPicHours: Number(form.minPicHours),
        compensationAmount: Number(form.compensationAmount),
      }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else {
      setMsg(`Requirement saved as ${statusOverride}.`);
      setForm({ ...form, title: "", assignmentLocation: "" });
      load();
    }
  }

  async function publishDraft(id: string) {
    setErr("");
    const res = await fetch(`/api/requirements/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "published" }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Crew Requirements</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Save drafts or publish live crew requirements for verified aviation professionals.
        </p>
      </div>

      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2.5 rounded-[2px]">{err}</p>}

      <form onSubmit={(e) => submit(e, "published")} className="aestra-card p-6 sm:p-8 space-y-4">
        <h2 className="font-serif text-2xl text-ivory">Create Crew Requirement</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="aestra-label">Requirement Title *</label>
            <input required className="aestra-input" placeholder="e.g. Global 7500 Captain, London to Dubai Rotation" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Category</label>
            <select className="aestra-input" value={form.professionalCategory} onChange={(e) => setForm({ ...form, professionalCategory: e.target.value })}>
              <option value="captain">Captain</option>
              <option value="first_officer">First Officer</option>
              <option value="senior_cabin_crew">Senior Cabin Crew</option>
              <option value="cabin_crew">Cabin Crew</option>
              <option value="flight_instructor">Flight Instructor</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input className="aestra-input" placeholder="Manufacturer" value={form.aircraftManufacturer} onChange={(e) => setForm({ ...form, aircraftManufacturer: e.target.value })} />
          <input className="aestra-input" placeholder="Model" value={form.aircraftModel} onChange={(e) => setForm({ ...form, aircraftModel: e.target.value })} />
          <input required className="aestra-input" placeholder="Reporting Location *" value={form.assignmentLocation} onChange={(e) => setForm({ ...form, assignmentLocation: e.target.value })} />
          <input className="aestra-input" placeholder="Jurisdiction (DGCA/EASA/FAA)" value={form.jurisdiction} onChange={(e) => setForm({ ...form, jurisdiction: e.target.value })} />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div>
            <label className="aestra-label">Start Date</label>
            <input type="date" required className="aestra-input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">End Date</label>
            <input type="date" required className="aestra-input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <div>
            <label className="aestra-label">Min Total Hrs</label>
            <input type="number" className="aestra-input tabular-nums" value={form.minTotalHours} onChange={(e) => setForm({ ...form, minTotalHours: Number(e.target.value) })} />
          </div>
          <div>
            <label className="aestra-label">Rate</label>
            <input type="number" className="aestra-input tabular-nums" value={form.compensationAmount} onChange={(e) => setForm({ ...form, compensationAmount: Number(e.target.value) })} />
          </div>
          <div>
            <label className="aestra-label">Currency</label>
            <select className="aestra-input" value={form.compensationCurrency} onChange={(e) => setForm({ ...form, compensationCurrency: e.target.value })}>
              <option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="INR">INR</option><option value="AED">AED</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button type="submit" className="aestra-btn-primary">Publish Requirement</button>
          <button type="button" onClick={(e) => submit(e, "draft")} className="aestra-btn-secondary">Save as Draft</button>
        </div>
      </form>

      <div className="aestra-card overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[700px]">
          <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
            <tr>
              <th className="p-4">Requirement</th>
              <th className="p-4">Aircraft & Base</th>
              <th className="p-4">Dates</th>
              <th className="p-4">Applicants</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {requirements.map((r) => (
              <tr key={String(r.id)} className="hover:bg-forest-rich/40">
                <td className="p-4">
                  <p className="text-ivory font-medium">{String(r.title)}</p>
                  <p className="text-xs text-gold-champagne tabular-nums mt-0.5">
                    {r.compensation_amount ? formatCurrency(Number(r.compensation_amount), String(r.compensation_currency)) : "—"}
                  </p>
                </td>
                <td className="p-4 text-xs text-ivory-muted">{String(r.aircraft_manufacturer || "")} {String(r.aircraft_model || "")} · {String(r.assignment_location)}</td>
                <td className="p-4 text-xs text-ivory-muted tabular-nums">{formatDate(String(r.start_date))} to {formatDate(String(r.end_date))}</td>
                <td className="p-4 text-ivory tabular-nums">{Number(r.application_count || 0)}</td>
                <td className="p-4"><StatusBadge status={String(r.status)} /></td>
                <td className="p-4 text-right">
                  {r.status === "draft" && (
                    <button type="button" onClick={() => publishDraft(String(r.id))} className="text-xs text-gold-champagne hover:underline">
                      Publish
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
