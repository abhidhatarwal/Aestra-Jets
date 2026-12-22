"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate, formatDateTime } from "@/lib/utils";
import { Download } from "lucide-react";

export default function AdminVerificationsPage() {
  const [data, setData] = useState<{
    professionals: Array<Record<string, unknown>>;
    operators: Array<Record<string, unknown>>;
    documents: Array<Record<string, unknown>>;
    history: Array<Record<string, unknown>>;
  }>({ professionals: [], operators: [], documents: [], history: [] });
  const [tab, setTab] = useState<"documents" | "professionals" | "operators" | "history">("documents");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/verifications");
    const d = await res.json();
    if (!res.ok) setErr(d.error || "Unable to load verification queue.");
    else setData(d);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function decide(targetType: "document" | "professional" | "operator", targetId: string, status: string) {
    setMsg("");
    setErr("");
    const rejectionReason =
      status === "rejected"
        ? window.prompt("Provide a clear reason for rejection:") || "Documentation did not meet verification standard."
        : undefined;
    const res = await fetch("/api/admin/verifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType, targetId, status, rejectionReason }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else {
      setMsg(`Updated ${targetType} status to ${status}. Audit record created.`);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Verification & Safety Queue</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Manual human review for documents, crew profiles, and operator organisations. Authority validation is not assumed unless integrated.
        </p>
      </div>

      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2 rounded-[2px]">{err}</p>}

      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        {(["documents", "professionals", "operators", "history"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs uppercase tracking-[0.14em] rounded-[2px] border transition-colors ${
              tab === t
                ? "border-gold-antique bg-emerald-dark text-gold-champagne"
                : "border-border-subtle text-ivory-muted hover:text-ivory"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "documents" && (
        <div className="aestra-card overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
              <tr>
                <th className="p-4">Document</th>
                <th className="p-4">Uploader</th>
                <th className="p-4">Expiry</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Review Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.documents.map((d) => (
                <tr key={String(d.id)}>
                  <td className="p-4">
                    <p className="text-ivory font-medium">{String(d.title)}</p>
                    <p className="text-xs text-ivory-subtle">{String(d.category)} · {String(d.file_name)}</p>
                  </td>
                  <td className="p-4 text-xs text-ivory-muted">{String(d.uploader_name)}</td>
                  <td className="p-4 text-xs text-ivory-muted tabular-nums">{formatDate(d.expiry_date as string | null)}</td>
                  <td className="p-4"><StatusBadge status={String(d.status)} /></td>
                  <td className="p-4 text-right space-x-2 whitespace-nowrap">
                    <a href={`/api/documents/${String(d.id)}/download`} className="text-xs text-ivory-muted hover:text-gold-champagne inline-flex items-center gap-1 mr-2">
                      <Download className="w-3.5 h-3.5" /> File
                    </a>
                    <button type="button" onClick={() => decide("document", String(d.id), "verified")} className="aestra-btn-primary !py-1 !px-3 !text-[10px]">Verify</button>
                    <button type="button" onClick={() => decide("document", String(d.id), "rejected")} className="aestra-btn-secondary !py-1 !px-3 !text-[10px]">Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "professionals" && (
        <div className="aestra-card overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[720px]">
            <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
              <tr>
                <th className="p-4">Professional</th>
                <th className="p-4">Category</th>
                <th className="p-4">Completion</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.professionals.map((p) => (
                <tr key={String(p.id)}>
                  <td className="p-4">
                    <p className="text-ivory font-medium">{String(p.full_name)}</p>
                    <p className="text-xs text-ivory-subtle">{String(p.email)}</p>
                  </td>
                  <td className="p-4 text-xs text-ivory-muted">{String(p.category).replace(/_/g, " ")}</td>
                  <td className="p-4 text-xs text-ivory tabular-nums">{Number(p.profile_completion_pct || 0)}%</td>
                  <td className="p-4"><StatusBadge status={String(p.verification_status)} /></td>
                  <td className="p-4 text-right space-x-2 whitespace-nowrap">
                    <button type="button" onClick={() => decide("professional", String(p.id), "approved")} className="aestra-btn-primary !py-1 !px-3 !text-[10px]">Approve</button>
                    <button type="button" onClick={() => decide("professional", String(p.id), "additional_info_required")} className="aestra-btn-secondary !py-1 !px-3 !text-[10px]">Request Info</button>
                    <button type="button" onClick={() => decide("professional", String(p.id), "rejected")} className="aestra-btn-ghost text-red-300 !py-1 !px-2 !text-[10px]">Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "operators" && (
        <div className="aestra-card overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[720px]">
            <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
              <tr>
                <th className="p-4">Organisation</th>
                <th className="p-4">Type & Country</th>
                <th className="p-4">AOC / Rep</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.operators.map((o) => (
                <tr key={String(o.id)}>
                  <td className="p-4">
                    <p className="text-ivory font-medium">{String(o.company_name)}</p>
                    <p className="text-xs text-ivory-subtle">{String(o.company_email)}</p>
                  </td>
                  <td className="p-4 text-xs text-ivory-muted">{String(o.organisation_type).replace(/_/g, " ")} · {String(o.country)}</td>
                  <td className="p-4 text-xs text-ivory-muted">{String(o.aoc_number || "—")} · {String(o.authorised_representative)}</td>
                  <td className="p-4"><StatusBadge status={String(o.verification_status)} /></td>
                  <td className="p-4 text-right space-x-2 whitespace-nowrap">
                    <button type="button" onClick={() => decide("operator", String(o.id), "approved")} className="aestra-btn-primary !py-1 !px-3 !text-[10px]">Approve</button>
                    <button type="button" onClick={() => decide("operator", String(o.id), "suspended")} className="aestra-btn-secondary !py-1 !px-3 !text-[10px]">Suspend</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "history" && (
        <div className="aestra-card p-5 space-y-3">
          {data.history.length === 0 ? (
            <p className="text-xs text-ivory-muted">No document review decisions recorded yet.</p>
          ) : (
            data.history.map((h) => (
              <div key={String(h.id)} className="border-b border-border-subtle pb-3 text-xs flex justify-between gap-4">
                <div>
                  <span className="text-ivory font-medium">{String(h.document_title)}</span> →{" "}
                  <span className="text-gold-champagne">{String(h.new_status)}</span>
                  <p className="text-ivory-muted mt-0.5">Reviewer: {String(h.reviewer_name)} · {String(h.rejection_reason || "Approved")}</p>
                </div>
                <span className="text-ivory-subtle tabular-nums">{formatDateTime(String(h.reviewed_at))}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
