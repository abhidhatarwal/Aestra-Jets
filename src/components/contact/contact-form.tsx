"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Mail, Globe, FileText, Clock, Info, Lock } from "lucide-react";
import type { SitePagesContent } from "@/lib/cms/homepage-schema";

const DRAFT_STORAGE_KEY = "aestra_contact_draft_v1";

export function ContactForm({ copy }: { copy: SitePagesContent["contact"] }) {
  const searchParams = useSearchParams();
  const brochurePending = searchParams.get("brochure") === "pending";

  const [form, setForm] = useState({
    name: "",
    email: "",
    organisation: "",
    inquiryType: "operator",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);

  // Restore saved draft on mount so a lost connection never wipes user input
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && (parsed.name || parsed.email || parsed.message)) {
          setForm((prev) => ({ ...prev, ...parsed }));
          setDraftRestored(true);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist draft cleanly while editing
  useEffect(() => {
    if (sent) return;
    try {
      if (form.name || form.email || form.message || form.organisation) {
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(form));
      }
    } catch {
      // Ignore storage errors
    }
  }, [form, sent]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit enquiry.");
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-14">
      <div className="lg:col-span-5 space-y-5">
        <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
          {copy.heading}
        </h1>
        <p className="text-sm sm:text-base text-ivory-muted font-light leading-relaxed">
          {copy.intro}
        </p>

        {brochurePending && (
          <div className="flex items-start gap-2.5 text-xs text-gold-champagne border border-gold-antique/35 bg-gold-antique/10 px-4 py-3 rounded-[4px]">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{copy.brochurePendingNote}</span>
          </div>
        )}

        <div className="space-y-3 pt-2 text-sm text-ivory-muted">
          <div className="flex items-center gap-3 text-ivory">
            <Mail className="w-4 h-4 text-gold-metallic shrink-0" />
            <a href={`mailto:${copy.email}`} className="hover:text-gold-champagne transition-colors">
              {copy.email}
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-gold-metallic shrink-0" />
            <span>{copy.websiteText}</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Clock className="w-4 h-4 text-gold-metallic shrink-0" />
            <span>{copy.responseTime}</span>
          </div>
        </div>

        <div className="pt-2">
          <a
            href="/api/brochure"
            target="_blank"
            rel="noopener noreferrer"
            className="aestra-btn-secondary"
          >
            <FileText className="w-4 h-4 shrink-0" />
            {copy.brochureCtaLabel}
          </a>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="bg-[#0c1a12] border border-ivory/[0.08] rounded-[6px] p-6 sm:p-9">
          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-gold-champagne mx-auto" />
              <h2 className="font-serif text-3xl text-ivory font-light">{copy.sentHeading}</h2>
              <p className="text-sm text-ivory-muted max-w-md mx-auto">
                {copy.sentMessage} ({form.email})
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {draftRestored && (
                <p className="text-[11px] text-ivory-subtle">
                  Draft restored automatically from your last session.
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="aestra-label">Full name *</label>
                  <input
                    className="aestra-input"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="aestra-label">Email *</label>
                  <input
                    type="email"
                    className="aestra-input"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="aestra-label">Organisation</label>
                  <input
                    className="aestra-input"
                    value={form.organisation}
                    onChange={(e) => setForm({ ...form, organisation: e.target.value })}
                  />
                </div>
                <div>
                  <label className="aestra-label">Topic</label>
                  <select
                    className="aestra-input"
                    value={form.inquiryType}
                    onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}
                  >
                    <option value="operator">Operator / Flight Department</option>
                    <option value="professional">Pilot / Cabin Crew</option>
                    <option value="enterprise">Enterprise Agreement</option>
                    <option value="general">General Enquiry</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="aestra-label">Message *</label>
                <textarea
                  rows={5}
                  className="aestra-input"
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Aircraft type, region, dates, or how we can help..."
                />
              </div>
              {error && (
                <p className="text-xs text-red-300 border border-red-800/60 bg-red-950/40 px-3 py-2 rounded-[4px]">
                  {error}
                </p>
              )}
              <div className="space-y-3 pt-1">
                <button type="submit" disabled={loading} className="aestra-btn-primary w-full sm:w-auto">
                  {loading ? "Sending..." : copy.submitLabel}
                </button>
                <p className="flex items-center gap-1.5 text-[11px] text-ivory-subtle">
                  <Lock className="w-3 h-3 shrink-0" />
                  Strictly confidential — no ad trackers, never shared or sold.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
