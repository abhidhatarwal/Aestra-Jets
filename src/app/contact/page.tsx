"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { CheckCircle2, Mail, Globe, FileText, Clock, Info } from "lucide-react";

function ContactContent() {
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
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12">
      <div className="lg:col-span-5 space-y-4 sm:space-y-6">
        <Eyebrow>Begin the Conversation</Eyebrow>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-ivory xl:whitespace-nowrap">
          Connect With Aestra Jets
        </h1>
        <GoldDivider />
        <p className="text-sm text-ivory-muted leading-relaxed">
          Whether you are sourcing qualified crew for an upcoming rotation, evaluating
          enterprise workforce governance, or asking about professional verification, our team
          will respond via official channels.
        </p>

        {brochurePending && (
          <div className="flex items-start gap-2.5 text-xs text-gold-champagne border border-gold-antique/45 bg-gold-antique/10 px-4 py-3 rounded-[2px]">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Our updated company brochure PDF is currently being finalised. Submit the form to
              receive a copy directly at your email.
            </span>
          </div>
        )}

        <div className="space-y-3.5 pt-2">
          <div className="flex items-center gap-3 text-sm text-ivory">
            <Mail className="w-4 h-4 text-gold-metallic shrink-0" />
            <a href="mailto:fly@aestrajets.com" className="hover:text-gold-champagne">
              fly@aestrajets.com
            </a>
          </div>
          <div className="flex items-center gap-3 text-sm text-ivory">
            <Globe className="w-4 h-4 text-gold-metallic shrink-0" />
            <span>www.aestrajets.com</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-ivory-muted">
            <Clock className="w-4 h-4 text-gold-metallic shrink-0" />
            <span>Responses within 1 business day</span>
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
            Get Brochure
          </a>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="luxury-frame bg-emerald-dark p-6 sm:p-10">
          {sent ? (
            <div className="py-8 sm:py-12 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-gold-champagne mx-auto" />
              <h2 className="font-serif text-3xl text-ivory">Enquiry Received</h2>
              <p className="text-sm text-ivory-muted max-w-md mx-auto">
                Your message has been logged in our operations inbox. Our team will follow up
                at {form.email}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="aestra-label">Full Name *</label>
                  <input
                    className="aestra-input"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="aestra-label">Email Address *</label>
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
                  <label className="aestra-label">Organisation (Optional)</label>
                  <input
                    className="aestra-input"
                    value={form.organisation}
                    onChange={(e) => setForm({ ...form, organisation: e.target.value })}
                  />
                </div>
                <div>
                  <label className="aestra-label">Enquiry Type</label>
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
                  placeholder="Share your aircraft type, operational region, timeline, or enquiry..."
                />
              </div>
              {error && (
                <p className="text-xs text-red-300 border border-red-800/60 bg-red-950/40 px-3 py-2 rounded-[2px]">
                  {error}
                </p>
              )}
              <button type="submit" disabled={loading} className="aestra-btn-primary w-full sm:w-auto">
                {loading ? "Submitting..." : "Submit Enquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <Suspense fallback={<div className="max-w-6xl mx-auto px-5 sm:px-8 text-sm text-ivory-muted">Loading...</div>}>
          <ContactContent />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
