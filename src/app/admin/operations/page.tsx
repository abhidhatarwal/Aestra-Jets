"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate, humanizeStatus } from "@/lib/utils";
import { Download } from "lucide-react";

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

export default function AdminOperationsPage() {
  const [tab, setTab] = useState<"requirements" | "bookings">("requirements");
  const [query, setQuery] = useState("");
  const [data, setData] = useState<{
    requirements: Array<Record<string, unknown>>;
    bookings: Array<Record<string, unknown>>;
  }>({ requirements: [], bookings: [] });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/admin/operations")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) setErr(d.error || "Unable to load operations.");
        else setData(d);
      })
      .finally(() => setLoading(false));
  }, []);

  const q = query.toLowerCase();
  const filteredReqs = data.requirements.filter((r) =>
    `${r.title || ""} ${r.company_name || ""} ${r.aircraft_model || ""} ${r.assignment_location || ""} ${r.status || ""}`
      .toLowerCase()
      .includes(q)
  );
  const filteredBookings = data.bookings.filter((b) =>
    `${b.booking_reference || ""} ${b.company_name || ""} ${b.professional_name || ""} ${b.status || ""}`
      .toLowerCase()
      .includes(q)
  );

  function handleExport() {
    if (tab === "requirements") {
      downloadCsv("aestra-requirements.csv", [
        ["Title", "Operator", "Role", "Aircraft", "Location", "Start", "End", "Status"],
        ...filteredReqs.map((r) => [
          String(r.title || ""),
          String(r.company_name || ""),
          String(r.professional_category || ""),
          `${r.aircraft_manufacturer || ""} ${r.aircraft_model || ""}`.trim(),
          String(r.assignment_location || ""),
          String(r.start_date || ""),
          String(r.end_date || ""),
          String(r.status || ""),
        ]),
      ]);
    } else {
      downloadCsv("aestra-bookings.csv", [
        ["Reference", "Operator", "Professional", "Start", "End", "Status"],
        ...filteredBookings.map((b) => [
          String(b.booking_reference || ""),
          String(b.company_name || ""),
          String(b.professional_name || ""),
          String(b.start_date || ""),
          String(b.end_date || ""),
          String(b.status || ""),
        ]),
      ]);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-ivory">Operations Monitor</h1>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <input
            className="aestra-input !w-full sm:!w-64 h-10 !py-0 text-sm"
            placeholder="Search operator, crew, or ref..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" onClick={handleExport} className="aestra-btn-secondary h-10 !py-0 !px-4 !text-[10px] whitespace-nowrap">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {err && (
        <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2 rounded-[2px]">
          {err}
        </p>
      )}

      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        <button
          type="button"
          onClick={() => setTab("requirements")}
          className={`px-4 py-2 text-xs uppercase tracking-[0.14em] rounded-[2px] border transition-colors ${
            tab === "requirements"
              ? "border-gold-antique bg-emerald-dark text-gold-champagne"
              : "border-border-subtle text-ivory-muted hover:text-ivory"
          }`}
        >
          Crew Requirements ({filteredReqs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`px-4 py-2 text-xs uppercase tracking-[0.14em] rounded-[2px] border transition-colors ${
            tab === "bookings"
              ? "border-gold-antique bg-emerald-dark text-gold-champagne"
              : "border-border-subtle text-ivory-muted hover:text-ivory"
          }`}
        >
          Bookings &amp; Missions ({filteredBookings.length})
        </button>
      </div>

      {loading ? (
        <div className="aestra-card p-8 text-sm text-ivory-muted">Loading operations...</div>
      ) : tab === "requirements" ? (
        <div className="aestra-card overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
              <tr>
                <th className="p-4">Requirement</th>
                <th className="p-4">Operator</th>
                <th className="p-4">Aircraft</th>
                <th className="p-4">Dates</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredReqs.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-xs text-ivory-muted">No crew requirements published yet.</td></tr>
              ) : (
                filteredReqs.map((r) => (
                  <tr key={String(r.id)}>
                    <td className="p-4">
                      <p className="text-ivory font-medium">{String(r.title)}</p>
                      <p className="text-xs text-ivory-subtle">{humanizeStatus(String(r.professional_category || ""))} · {String(r.assignment_location || "TBD")}</p>
                    </td>
                    <td className="p-4 text-xs text-ivory-muted">{String(r.company_name)}</td>
                    <td className="p-4 text-xs text-ivory-muted">{`${r.aircraft_manufacturer || ""} ${r.aircraft_model || ""}`.trim() || "—"}</td>
                    <td className="p-4 text-xs text-ivory-subtle tabular-nums whitespace-nowrap">
                      {formatDate(r.start_date as string | null)} – {formatDate(r.end_date as string | null)}
                    </td>
                    <td className="p-4"><StatusBadge status={String(r.status)} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="aestra-card overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
              <tr>
                <th className="p-4">Reference</th>
                <th className="p-4">Operator</th>
                <th className="p-4">Crew Member</th>
                <th className="p-4">Dates</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredBookings.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-xs text-ivory-muted">No bookings recorded yet.</td></tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={String(b.id)}>
                    <td className="p-4 text-ivory font-medium tabular-nums">{String(b.booking_reference)}</td>
                    <td className="p-4 text-xs text-ivory-muted">{String(b.company_name)}</td>
                    <td className="p-4 text-xs text-ivory-muted">
                      {String(b.professional_name)}
                      {b.professional_category ? ` · ${humanizeStatus(String(b.professional_category))}` : ""}
                    </td>
                    <td className="p-4 text-xs text-ivory-subtle tabular-nums whitespace-nowrap">
                      {formatDate(b.start_date as string | null)} – {formatDate(b.end_date as string | null)}
                    </td>
                    <td className="p-4"><StatusBadge status={String(b.status)} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
