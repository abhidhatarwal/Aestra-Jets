"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatDateTime } from "@/lib/utils";
import { Mail, CheckCircle2 } from "lucide-react";
import {
  EmailComposerModal,
  type EmailComposerTarget,
} from "@/components/admin/email-composer-modal";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  organisation?: string | null;
  inquiry_type: string;
  message: string;
  status: string;
  created_at: string;
}

export default function AdminEnquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filter, setFilter] = useState<"all" | "new" | "replied" | "resolved">("all");
  const [query, setQuery] = useState("");
  const [myEmail, setMyEmail] = useState("fly@aestrajets.com");
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailTarget, setEmailTarget] = useState<EmailComposerTarget | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [res, meRes] = await Promise.all([
      fetch("/api/admin/enquiries"),
      fetch("/api/auth/me", { cache: "no-store" }),
    ]);
    const d = await res.json();
    const me = await meRes.json();
    if (!res.ok) setErr(d.error || "Unable to load enquiries.");
    else setInquiries(d.inquiries || []);
    if (me?.user?.email && String(me.user.email).endsWith("@aestrajets.com")) {
      setMyEmail(String(me.user.email));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: "new" | "replied" | "resolved") {
    setMsg("");
    setErr("");
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error || "Unable to update status.");
    else {
      setMsg(`Enquiry marked as ${status}.`);
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    }
  }

  function openReply(inq: Inquiry) {
    setEmailTarget({
      defaultFrom: myEmail,
      to: inq.email,
      recipientLabel: inq.name,
      subject: `Re: Your Aestra Jets Enquiry (${inq.inquiry_type})`,
    });
    setEmailOpen(true);
  }

  const filtered = inquiries.filter((i) => {
    if (filter !== "all" && (i.status || "new") !== filter) return false;
    if (!query.trim()) return true;
    return `${i.name} ${i.email} ${i.organisation || ""} ${i.inquiry_type} ${i.message}`
      .toLowerCase()
      .includes(query.toLowerCase());
  });

  const countFor = (st: string) =>
    st === "all"
      ? inquiries.length
      : inquiries.filter((i) => (i.status || "new") === st).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-ivory">Contact Enquiries</h1>
        <input
          className="aestra-input !w-full lg:!w-72 h-10 !py-0 text-sm"
          placeholder="Search name, email, or message..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "new", "replied", "resolved"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] rounded-[2px] border transition-colors ${
              filter === st
                ? "border-gold-antique bg-gold-antique/15 text-gold-champagne"
                : "border-border-subtle text-ivory-muted hover:text-ivory"
            }`}
          >
            {st} ({countFor(st)})
          </button>
        ))}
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

      {loading ? (
        <div className="aestra-card p-8 text-sm text-ivory-muted">Loading enquiries...</div>
      ) : filtered.length === 0 ? (
        <div className="aestra-card p-10 text-center text-sm text-ivory-muted">
          No enquiries match this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => (
            <div key={inq.id} className="aestra-card p-5 sm:p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-xl text-ivory">{inq.name}</h2>
                    <StatusBadge status={inq.status || "new"} />
                    <span className="text-[10px] uppercase tracking-[0.14em] text-gold-metallic border border-gold-antique/35 px-2 py-0.5 rounded-[2px]">
                      {inq.inquiry_type}
                    </span>
                  </div>
                  <p className="text-xs text-ivory-subtle">
                    <a href={`mailto:${inq.email}`} className="text-gold-champagne hover:underline">
                      {inq.email}
                    </a>
                    {inq.organisation ? ` · ${inq.organisation}` : ""} ·{" "}
                    <span className="tabular-nums">{formatDateTime(inq.created_at)}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openReply(inq)}
                    className="aestra-btn-primary !py-1.5 !px-3 !text-[10px]"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Reply
                  </button>
                  {inq.status !== "replied" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(inq.id, "replied")}
                      className="aestra-btn-secondary !py-1.5 !px-3 !text-[10px]"
                    >
                      Mark Replied
                    </button>
                  )}
                  {inq.status !== "resolved" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(inq.id, "resolved")}
                      className="aestra-btn-secondary !py-1.5 !px-3 !text-[10px]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolve
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-ivory-muted leading-relaxed whitespace-pre-wrap border-t border-border-subtle/70 pt-3">
                {inq.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <EmailComposerModal
        open={emailOpen}
        target={emailTarget}
        onClose={() => setEmailOpen(false)}
        onSent={(summary) => {
          setErr("");
          setMsg(summary);
        }}
      />
    </div>
  );
}
