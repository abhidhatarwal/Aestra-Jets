"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { formatDateTime } from "@/lib/utils";
import { FileText, Upload, ExternalLink, Trash2, Download } from "lucide-react";

interface BrochureMeta {
  fileName: string;
  sizeBytes: number;
  uploadedAt: string;
  uploadedByName: string;
  uploadedByTitle: string;
}

const WEIGHT_LABELS: Record<string, string> = {
  aircraftQualification: "Aircraft Qualification (%)",
  availability: "Availability (%)",
  experience: "Flight Experience (%)",
  location: "Location Suitability (%)",
  otherRequirements: "Other Requirements (%)",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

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

export default function AdminSettingsPage() {
  const [weights, setWeights] = useState({ aircraftQualification: 30, availability: 25, experience: 20, location: 10, otherRequirements: 15 });
  const [commercial, setCommercial] = useState({ modelType: "percentage", percentageFee: 0, fixedFee: 0, defaultCurrency: "USD", taxRatePct: 0 });
  const [audit, setAudit] = useState<Array<Record<string, unknown>>>([]);
  const [auditQuery, setAuditQuery] = useState("");
  const [brochure, setBrochure] = useState<BrochureMeta | null>(null);
  const [canManageSettings, setCanManageSettings] = useState(false);
  const [canViewAudit, setCanViewAudit] = useState(false);
  const [canManageBrochure, setCanManageBrochure] = useState(false);
  const [uploadingBrochure, setUploadingBrochure] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async () => {
    const [meRes, brochureRes] = await Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/brochure?meta=1", { cache: "no-store" }).then((r) => r.json()),
    ]);
    const user = meRes?.user;
    const isCeo = Boolean(user && (user.roles?.includes("super_admin") || user.hierarchyLevel === 1));
    const isSettingsAllowed = Boolean(user && (isCeo || user.permissions?.includes("settings.manage")));
    const isAuditAllowed = Boolean(user && !user.isAdvisor && (isCeo || user.hierarchyLevel === 2 || user.permissions?.includes("audit.view")));
    const isBrochureAllowed = Boolean(
      user && !user.isAdvisor && (isCeo || user.hierarchyLevel === 2 || user.hierarchyLevel === 3)
    );

    setCanManageSettings(isSettingsAllowed);
    setCanViewAudit(isAuditAllowed);
    setCanManageBrochure(isBrochureAllowed);
    setBrochure(brochureRes?.brochure || null);

    const extra: Promise<void>[] = [];
    if (isSettingsAllowed) {
      extra.push(
        fetch("/api/admin/settings")
          .then((r) => r.json())
          .then((sRes) => {
            for (const s of sRes.settings || []) {
              if (s.key === "matching_weights") setWeights(s.value);
              if (s.key === "commercial_model") setCommercial(s.value);
            }
          })
      );
    }
    if (isAuditAllowed) {
      extra.push(
        fetch("/api/admin/audit")
          .then((r) => r.json())
          .then((aRes) => setAudit(aRes.logs || []))
      );
    }
    await Promise.all(extra);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const weightTotal = Object.values(weights).reduce((sum, n) => sum + Number(n || 0), 0);

  async function saveSetting(key: string, category: string, value: unknown) {
    setMsg("");
    setErr("");
    if (key === "matching_weights" && Math.round(weightTotal * 100) / 100 !== 100) {
      setErr(`Matching weights must add up to 100% (currently ${weightTotal}%).`);
      return;
    }
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, category, value }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else {
      setMsg(`Saved setting "${key.replace(/_/g, " ")}".`);
      load();
    }
  }

  async function handleBrochureUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBrochure(true);
    setMsg("");
    setErr("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/brochure", {
        method: "POST",
        body: fd,
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Upload failed.");
      setBrochure(out.brochure);
      setMsg(`Company brochure updated (${out.brochure.fileName}).`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed to upload brochure.");
    } finally {
      setUploadingBrochure(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleBrochureRemove() {
    setMsg("");
    setErr("");
    const res = await fetch("/api/brochure", { method: "DELETE" });
    const out = await res.json();
    if (!res.ok) {
      setErr(out.error || "Failed to remove brochure.");
    } else {
      setBrochure(null);
      setMsg("Company brochure removed.");
    }
  }

  const filteredAudit = audit.filter((log) => {
    if (!auditQuery.trim()) return true;
    return `${log.actor_name || ""} ${log.actor_email || ""} ${log.action || ""} ${log.entity_type || ""} ${log.entity_id || ""}`
      .toLowerCase()
      .includes(auditQuery.toLowerCase());
  });

  function exportAuditCsv() {
    downloadCsv("aestra-audit-log.csv", [
      ["Timestamp", "Actor", "Email", "Action", "Entity Type", "Entity ID"],
      ...filteredAudit.map((l) => [
        String(l.created_at || ""),
        String(l.actor_name || "System"),
        String(l.actor_email || ""),
        String(l.action || ""),
        String(l.entity_type || ""),
        String(l.entity_id || ""),
      ]),
    ]);
  }

  const pageHeading = canManageSettings
    ? "System Settings & Audit Logs"
    : canViewAudit
      ? "Brochure & Audit Logs"
      : "Company Brochure";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ivory">{pageHeading}</h1>
      </div>

      {msg && (
        <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2 rounded-[2px]">
          {msg}
        </p>
      )}
      {err && (
        <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2 rounded-[2px]">
          {err}
        </p>
      )}

      {/* Company Brochure Upload Card */}
      {canManageBrochure && (
        <div className="aestra-card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-[2px] border border-gold-antique/45 bg-gold-antique/15 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-gold-champagne" />
              </div>
              <div>
                <h2 className="font-serif text-2xl text-ivory">Company Brochure</h2>
                <p className="text-xs text-ivory-muted">
                  PDF opened by visitors clicking &ldquo;Get Brochure&rdquo; on the Contact page (max 25 MB).
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={handleBrochureUpload}
              />
              <button
                type="button"
                disabled={uploadingBrochure}
                onClick={() => fileInputRef.current?.click()}
                className="aestra-btn-primary !py-2 !px-4"
              >
                <Upload className="w-4 h-4" />
                {uploadingBrochure
                  ? "Uploading..."
                  : brochure
                    ? "Replace PDF"
                    : "Upload Brochure PDF"}
              </button>
            </div>
          </div>

          {brochure ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-forest-deep border border-border-subtle p-4 rounded-[2px]">
              <div className="min-w-0 space-y-1">
                <p className="text-sm text-ivory font-medium truncate">{brochure.fileName}</p>
                <p className="text-xs text-ivory-subtle tabular-nums">
                  {formatFileSize(brochure.sizeBytes)} · Uploaded {formatDateTime(brochure.uploadedAt)} by{" "}
                  <span className="text-gold-champagne">
                    {brochure.uploadedByName} ({brochure.uploadedByTitle})
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="/api/brochure"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="aestra-btn-secondary !py-1.5 !px-3 !text-[10px]"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open PDF
                </a>
                <button
                  type="button"
                  onClick={handleBrochureRemove}
                  title="Remove brochure"
                  className="p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-red-300 hover:border-red-700/60 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-ivory-subtle bg-forest-deep/60 border border-dashed border-border-subtle p-5 rounded-[2px]">
              No brochure uploaded yet. Upload a PDF above to activate the &ldquo;Get Brochure&rdquo; button on the Contact page.
            </p>
          )}
        </div>
      )}

      {canManageSettings && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="aestra-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl text-ivory">Matching Engine Weights</h2>
              <span
                className={`text-xs uppercase tracking-[0.14em] tabular-nums px-2.5 py-1 rounded-[2px] border ${
                  weightTotal === 100
                    ? "border-gold-antique/45 bg-gold-antique/10 text-gold-champagne"
                    : "border-red-700/60 bg-red-950/40 text-red-200"
                }`}
              >
                Total: {weightTotal}%
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(weights).map(([k, v]) => (
                <div key={k}>
                  <label className="aestra-label">{WEIGHT_LABELS[k] || k}</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className="aestra-input tabular-nums"
                    value={v}
                    onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) })}
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              disabled={weightTotal !== 100}
              onClick={() => saveSetting("matching_weights", "marketplace", weights)}
              className="aestra-btn-primary !py-2 disabled:opacity-50"
            >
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

      {canViewAudit && (
        <div className="aestra-card overflow-x-auto">
          <div className="p-5 border-b border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-serif text-xl text-ivory">Immutable Audit Log ({filteredAudit.length})</h2>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <input
                className="aestra-input !w-full sm:!w-64 h-9 !py-0 text-xs"
                placeholder="Filter by actor, action, or entity..."
                value={auditQuery}
                onChange={(e) => setAuditQuery(e.target.value)}
              />
              <button
                type="button"
                onClick={exportAuditCsv}
                className="aestra-btn-secondary h-9 !py-0 !px-3 !text-[10px] whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
          </div>
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead className="border-b border-border-subtle uppercase tracking-[0.16em] text-ivory-muted">
              <tr><th className="p-4">Time</th><th className="p-4">Actor</th><th className="p-4">Action</th><th className="p-4">Entity</th></tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredAudit.length === 0 ? (
                <tr><td colSpan={4} className="p-6 text-center text-ivory-muted">No matching audit events.</td></tr>
              ) : (
                filteredAudit.map((log) => (
                  <tr key={String(log.id)}>
                    <td className="p-3.5 text-ivory-subtle tabular-nums">{formatDateTime(String(log.created_at))}</td>
                    <td className="p-3.5 text-ivory">{String(log.actor_name || log.actor_email || "System")}</td>
                    <td className="p-3.5 text-gold-champagne font-medium">{String(log.action).replace(/\./g, " · ")}</td>
                    <td className="p-3.5 text-ivory-muted">{String(log.entity_type).replace(/_/g, " ")} ({String(log.entity_id || "").slice(0, 8)})</td>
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
