"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";

export default function AdminCmsPage() {
  const [sections, setSections] = useState<Array<Record<string, unknown>>>([]);
  const [faqs, setFaqs] = useState<Array<Record<string, unknown>>>([]);
  const [newFaq, setNewFaq] = useState({ category: "general", question: "", answer: "" });
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/cms?includeDrafts=true");
    const d = await res.json();
    setSections(d.sections || []);
    setFaqs(d.faqs || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveSection(sec: Record<string, unknown>, status: "draft" | "published") {
    const res = await fetch("/api/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionKey: sec.sectionKey,
        pageSlug: sec.pageSlug,
        title: sec.title,
        subtitle: sec.subtitle,
        imageUrl: sec.imageUrl,
        body: sec.body,
        status,
      }),
    });
    if (res.ok) {
      setMsg(`Section "${sec.sectionKey}" saved as ${status}.`);
      load();
    }
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!newFaq.question || !newFaq.answer) return;
    const res = await fetch("/api/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "faq", ...newFaq, isPublished: true }),
    });
    if (res.ok) {
      setNewFaq({ category: "general", question: "", answer: "" });
      setMsg("FAQ published.");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Website Content Management (CMS)</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Edit live corporate copy and FAQs with draft and publish controls — no source code edits required.
        </p>
      </div>
      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2 rounded-[2px]">{msg}</p>}

      <div className="space-y-4">
        <h2 className="font-serif text-2xl text-ivory">Homepage Sections</h2>
        {sections.map((s, idx) => (
          <div key={String(s.sectionKey)} className="aestra-card p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold-metallic">{String(s.sectionKey)}</p>
              <StatusBadge status={String(s.status)} />
            </div>
            <input
              className="aestra-input"
              value={String(s.title || "")}
              onChange={(e) => {
                const next = [...sections];
                next[idx] = { ...s, title: e.target.value };
                setSections(next);
              }}
            />
            <textarea
              rows={2}
              className="aestra-input"
              value={String(s.subtitle || "")}
              onChange={(e) => {
                const next = [...sections];
                next[idx] = { ...s, subtitle: e.target.value };
                setSections(next);
              }}
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => saveSection(s, "published")} className="aestra-btn-primary !py-1.5 !px-4">Publish</button>
              <button type="button" onClick={() => saveSection(s, "draft")} className="aestra-btn-secondary !py-1.5 !px-4">Save Draft</button>
            </div>
          </div>
        ))}
      </div>

      <div className="aestra-card p-6 space-y-4">
        <h2 className="font-serif text-2xl text-ivory">FAQs ({faqs.length})</h2>
        <form onSubmit={addFaq} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select className="aestra-input" value={newFaq.category} onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}>
              <option value="general">General</option><option value="verification">Verification</option><option value="operators">Operators</option><option value="professionals">Professionals</option><option value="payments">Payments</option>
            </select>
            <input className="aestra-input md:col-span-2" placeholder="Question" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} />
          </div>
          <textarea rows={2} className="aestra-input" placeholder="Answer" value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} />
          <button type="submit" className="aestra-btn-primary !py-2">Add Published FAQ</button>
        </form>
      </div>
    </div>
  );
}
