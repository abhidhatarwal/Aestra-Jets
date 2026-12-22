"use client";

import { useState, useEffect } from "react";
import { Eyebrow } from "@/components/ui/brand-primitives";
import { Mail, Send, X } from "lucide-react";

export const SENDER_OPTIONS = [
  { label: "Aestra Jets (fly@aestrajets.com)", value: "fly@aestrajets.com", name: "Aestra Jets" },
  { label: "CEO (ceo@aestrajets.com)", value: "ceo@aestrajets.com", name: "Aestra Jets — CEO" },
  { label: "COO (coo@aestrajets.com)", value: "coo@aestrajets.com", name: "Aestra Jets — COO" },
  { label: "VP Ops (vpops@aestrajets.com)", value: "vpops@aestrajets.com", name: "Aestra Jets — VP Ops" },
  { label: "AVP Aviation (avpaviation@aestrajets.com)", value: "avpaviation@aestrajets.com", name: "Aestra Jets — Aviation" },
  { label: "AVP Compliance (avpcomplaince@aestrajets.com)", value: "avpcomplaince@aestrajets.com", name: "Aestra Jets — Compliance" },
  { label: "AVP Ops (avpops@aestrajets.com)", value: "avpops@aestrajets.com", name: "Aestra Jets — Operations" },
  { label: "AVP Finance (avpfinance@aestrajets.com)", value: "avpfinance@aestrajets.com", name: "Aestra Jets — Finance" },
];

export interface EmailComposerTarget {
  to?: string;
  recipientLabel?: string;
  subject?: string;
  defaultFrom?: string;
  defaultMode?: "custom" | "all_team" | "all_advisors" | "all_internal";
}

export function EmailComposerModal({
  open,
  target,
  onClose,
  onSent,
}: {
  open: boolean;
  target: EmailComposerTarget | null;
  onClose: () => void;
  onSent?: (summary: string) => void;
}) {
  const [mode, setMode] = useState<"custom" | "all_team" | "all_advisors" | "all_internal">("custom");
  const [to, setTo] = useState("");
  const [fromAddress, setFromAddress] = useState("fly@aestrajets.com");
  const [senderName, setSenderName] = useState("Aestra Jets");
  const [eyebrow, setEyebrow] = useState("Official Communication");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    setMode(target?.defaultMode || "custom");
    setTo(target?.to || "");
    const preset = SENDER_OPTIONS.find((s) => s.value === target?.defaultFrom) || SENDER_OPTIONS[0];
    setFromAddress(preset.value);
    setSenderName(preset.name);
    setEyebrow("Official Communication");
    setSubject(target?.subject || "");
    setBody("");
    setCtaLabel("");
    setCtaUrl("");
    setReplyTo("");
    setErr("");
  }, [open, target]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          to: mode === "custom" ? to : "",
          fromAddress,
          senderName,
          eyebrow,
          subject,
          body,
          ctaLabel: ctaLabel.trim(),
          ctaUrl: ctaUrl.trim(),
          replyTo: replyTo.trim(),
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Failed to send email.");
      const summary =
        out.failedCount > 0
          ? `Sent ${out.sentCount} email(s) (${out.failedCount} failed).`
          : `Email sent successfully to ${out.sentCount} recipient(s) from ${fromAddress}.`;
      onSent?.(summary);
      onClose();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to send email.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
      <div className="w-full max-w-2xl luxury-frame bg-emerald-dark p-6 sm:p-8 relative space-y-5 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close email composer"
          className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full border border-border-subtle text-ivory-muted hover:text-gold-champagne"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-[2px] border border-gold-antique/45 bg-gold-antique/15 flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4 text-gold-champagne" />
          </div>
          <div>
            <Eyebrow>Verified Domain Mail · @aestrajets.com</Eyebrow>
            <h2 className="font-serif text-2xl text-ivory">
              {target?.recipientLabel ? `Email ${target.recipientLabel}` : "Send Email"}
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="aestra-label">From Position</label>
              <select
                className="aestra-input"
                value={fromAddress}
                onChange={(e) => {
                  const chosen = SENDER_OPTIONS.find((s) => s.value === e.target.value);
                  setFromAddress(e.target.value);
                  if (chosen) setSenderName(chosen.name);
                }}
              >
                {SENDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="aestra-label">Recipient Mode</label>
              <select
                className="aestra-input"
                value={mode}
                onChange={(e) =>
                  setMode(e.target.value as "custom" | "all_team" | "all_advisors" | "all_internal")
                }
              >
                <option value="custom">Specific Email(s)</option>
                <option value="all_team">All Executive Team (L1–L4)</option>
                <option value="all_advisors">All Advisory Board</option>
                <option value="all_internal">All Team &amp; Advisory Board</option>
              </select>
            </div>
          </div>

          {mode === "custom" && (
            <div>
              <label className="aestra-label">To (comma-separated for multiple) *</label>
              <input
                required
                className="aestra-input"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="name@company.com, other@company.com"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="aestra-label">Subject *</label>
              <input
                required
                className="aestra-input"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject line"
              />
            </div>
            <div>
              <label className="aestra-label">Header Label</label>
              <input
                className="aestra-input"
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                placeholder="Official Communication"
              />
            </div>
          </div>

          <div>
            <label className="aestra-label">Message *</label>
            <textarea
              required
              rows={6}
              className="aestra-input"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message. Blank lines create new paragraphs inside the branded Aestra Jets email template."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="aestra-label">Button Label (Optional)</label>
              <input
                className="aestra-input"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Open Portal"
              />
            </div>
            <div>
              <label className="aestra-label">Button URL (Optional)</label>
              <input
                className="aestra-input"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="https://www.aestrajets.com"
              />
            </div>
            <div>
              <label className="aestra-label">Reply-To (Optional)</label>
              <input
                type="email"
                className="aestra-input"
                value={replyTo}
                onChange={(e) => setReplyTo(e.target.value)}
                placeholder="ceo@aestrajets.com"
              />
            </div>
          </div>

          {err && (
            <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">
              {err}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button type="button" onClick={onClose} className="aestra-btn-secondary !py-2.5">
              Cancel
            </button>
            <button type="submit" disabled={sending} className="aestra-btn-primary !py-2.5">
              <Send className="w-4 h-4" />
              {sending ? "Sending..." : "Send Email"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
