"use client";

import { useState, useEffect, useCallback } from "react";
import { formatDateTime } from "@/lib/utils";

export default function AdminSettingsPage() {
  const [weights, setWeights] = useState({ aircraftQualification: 30, availability: 25, experience: 20, location: 10, otherRequirements: 15 });
  const [commercial, setCommercial] = useState({ modelType: "percentage", percentageFee: 0, fixedFee: 0, defaultCurrency: "USD", taxRatePct: 0 });
  const [audit, setAudit] = useState<Array<Record<string, unknown>>>([]);
  const [canManageSettings, setCanManageSettings] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const [meRes, sRes, aRes] = await Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/admin/settings").then((r) => r.json()),
      fetch("/api/admin/audit").then((r) => r.json()),
    ]);
    const user = meRes?.user;
    const isAllowed = Boolean(
      user && (user.roles?.includes("super_admin") || user.permissions?.includes("settings.manage"))
    );
    setCanManageSettings(isAllowed);
    for (const s of sRes.settings || []) {
      if (s.key === "matching_weights") setWeights(s.value);
      if (s.key === "commercial_model") setCommercial(s.value);
    }
    setAudit(aRes.logs || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveSetting(key: string, category: string, value: unknown) {
    setMsg("");
    setErr("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, category, value }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else {
      setMsg(`Saved setting "${key}".`);
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ivory">
          {canManageSettings ? "System Settings & Audit Logs" : "Audit Logs"}
        </h1>
      </div>
      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2 rounded-[2px]">{err}</p>}

      {canManageSettings && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">Matching Engine Weights</h2>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(weights).map(([k, v]) => (
                <div key={k}>
                  <label className="aestra-label">{k}</label>
                  <input
                    type="number"
                    className="aestra-input tabular-nums"
                    value={v}
                    onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) })}
                  />
                </div>
              ))}
            </div>
            <button type="button" onClick={() => saveSetting("matching_weights", "marketplace", weights)} className="aestra-btn-primary !py-2">
              Save Matching Weights
            </button>
          </div>

          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">Commercial Model</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="aestra-label">Model Type</label>
                <select className="aestra-input" value={commercial.modelType} onChange={(e) => setCommercial({ ...commercial, modelType: e.target.value })}>
                  <option value="percentage">Percentage Commission</option>
                  <option value="fixed">Fixed Service Fee</option>
                  <option value="enterprise">Enterprise Agreement</option>
                  <option value="none">No Fee</option>
                </select>
              </div>
              <div>
                <label className="aestra-label">Default Currency</label>
                <select className="aestra-input" value={commercial.defaultCurrency} onChange={(e) => setCommercial({ ...commercial, defaultCurrency: e.target.value })}>
                  <option value="USD">USD</option><option value="EUR">EUR</option><option value="INR">INR</option><option value="AED">AED</option><option value="GBP">GBP</option>
                </select>
              </div>
              <div>
                <label className="aestra-label">Percentage Fee (%)</label>
                <input type="number" step="0.1" className="aestra-input tabular-nums" value={commercial.percentageFee} onChange={(e) => setCommercial({ ...commercial, percentageFee: Number(e.target.value) })} />
              </div>
              <div>
                <label className="aestra-label">Fixed Fee Amount</label>
                <input type="number" step="1" className="aestra-input tabular-nums" value={commercial.fixedFee} onChange={(e) => setCommercial({ ...commercial, fixedFee: Number(e.target.value) })} />
              </div>
              <div>
                <label className="aestra-label">Tax Rate (%)</label>
                <input type="number" step="0.1" className="aestra-input tabular-nums" value={commercial.taxRatePct} onChange={(e) => setCommercial({ ...commercial, taxRatePct: Number(e.target.value) })} />
              </div>
            </div>
            <button type="button" onClick={() => saveSetting("commercial_model", "payments", commercial)} className="aestra-btn-primary !py-2">
              Save Commercial Model
            </button>
          </div>
        </div>
      )}

      <div className="aestra-card overflow-x-auto">
        <div className="p-5 border-b border-border-subtle font-serif text-xl text-ivory">Immutable Audit Log</div>
        <table className="w-full text-left text-xs min-w-[680px]">
          <thead className="border-b border-border-subtle uppercase tracking-[0.16em] text-ivory-muted">
            <tr><th className="p-4">Time</th><th className="p-4">Actor</th><th className="p-4">Action</th><th className="p-4">Entity</th></tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {audit.map((log) => (
              <tr key={String(log.id)}>
                <td className="p-3.5 text-ivory-subtle tabular-nums">{formatDateTime(String(log.created_at))}</td>
                <td className="p-3.5 text-ivory">{String(log.actor_name || log.actor_email || "System")}</td>
                <td className="p-3.5 text-gold-champagne font-medium">{String(log.action)}</td>
                <td className="p-3.5 text-ivory-muted">{String(log.entity_type)} ({String(log.entity_id || "").slice(0, 8)})</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
