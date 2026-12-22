"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate } from "@/lib/utils";

export default function OperatorApplicationsPage() {
  const [apps, setApps] = useState<Array<Record<string, unknown>>>([]);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/applications");
    const d = await res.json();
    setApps(d.applications || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: string) {
    const res = await fetch(`/api/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMsg(`Application marked ${status}.`);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Applications</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Review, shortlist, select, or reject crew applications ranked by match score.
        </p>
      </div>
      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2 rounded-[2px]">{msg}</p>}

      <div className="space-y-4">
        {apps.length === 0 ? (
          <div className="aestra-card p-10 text-center text-xs text-ivory-muted">
            No applications received yet.
          </div>
        ) : (
          apps.map((a) => (
            <div key={String(a.id)} className="aestra-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-gold-metallic">
                  {String(a.requirement_title)} · {formatDate(String(a.start_date))}
                </p>
                <h2 className="font-serif text-2xl text-ivory mt-1">{String(a.professional_name)}</h2>
                <p className="text-xs text-ivory-muted mt-1 tabular-nums">
                  {String(a.current_location || "—")} · {Number(a.total_flight_hours || 0).toLocaleString()} hrs · Match Score: <span className="text-gold-champagne">{a.match_score ? `${a.match_score}%` : "—"}</span>
                </p>
                {Boolean(a.cover_note) && <p className="text-xs text-ivory-subtle mt-2 italic">&ldquo;{String(a.cover_note)}&rdquo;</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={String(a.status)} />
                <button type="button" onClick={() => updateStatus(String(a.id), "shortlisted")} className="aestra-btn-secondary !py-1.5 !px-3">Shortlist</button>
                <button type="button" onClick={() => updateStatus(String(a.id), "selected")} className="aestra-btn-primary !py-1.5 !px-3">Select</button>
                <button type="button" onClick={() => updateStatus(String(a.id), "rejected")} className="aestra-btn-ghost text-red-300 hover:text-red-200 !py-1.5">Reject</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
