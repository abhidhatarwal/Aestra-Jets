"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Eyebrow, GoldDivider, StatusBadge } from "@/components/ui/brand-primitives";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  mergeHomepageContent,
  type HomepageContent,
} from "@/lib/cms/homepage-schema";
import { ExternalLink, Save } from "lucide-react";

type TabKey =
  | "hero"
  | "intro"
  | "challenges"
  | "workflow"
  | "trustSplit"
  | "whoWeServe"
  | "services"
  | "whyAestra"
  | "benefits"
  | "joinCta"
  | "vision"
  | "finalCta"
  | "footer"
  | "faqs";

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "hero", label: "Hero" },
  { key: "intro", label: "Introduction" },
  { key: "challenges", label: "Challenges (6)" },
  { key: "workflow", label: "Workflow (6)" },
  { key: "trustSplit", label: "Trust Split" },
  { key: "whoWeServe", label: "Who We Serve" },
  { key: "services", label: "Services (10)" },
  { key: "whyAestra", label: "Why Aestra" },
  { key: "benefits", label: "Benefits (3)" },
  { key: "joinCta", label: "Join CTAs" },
  { key: "vision", label: "Vision" },
  { key: "finalCta", label: "Final CTA" },
  { key: "footer", label: "Footer" },
  { key: "faqs", label: "FAQs" },
];

export default function AdminWebsiteCmsPage() {
  const [content, setContent] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [cmsStatus, setCmsStatus] = useState<"published" | "draft">("published");
  const [faqs, setFaqs] = useState<Array<Record<string, unknown>>>([]);
  const [newFaq, setNewFaq] = useState({ category: "general", question: "", answer: "" });
  const [tab, setTab] = useState<TabKey>("hero");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/cms?includeDrafts=true");
    const d = await res.json();
    const fullSec = (d.sections || []).find((s: { sectionKey: string }) => s.sectionKey === "homepage_full");
    if (fullSec?.body) {
      setContent(mergeHomepageContent(fullSec.body));
      setCmsStatus(fullSec.status === "draft" ? "draft" : "published");
    }
    setFaqs(d.faqs || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveHomepage(status: "published" | "draft") {
    setSaving(true);
    setMsg("");
    setErr("");
    const res = await fetch("/api/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionKey: "homepage_full",
        pageSlug: "home",
        title: content.hero.headline,
        subtitle: content.hero.subtitle,
        imageUrl: content.hero.imageUrl,
        body: content,
        status,
      }),
    });
    const out = await res.json();
    setSaving(false);
    if (!res.ok) setErr(out.error || "Unable to save website changes.");
    else {
      setCmsStatus(status);
      setMsg(
        status === "published"
          ? "Published live — all homepage text updates are now visible at aestrajets.com."
          : "Saved as draft."
      );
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Eyebrow>Website Editor</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
            Website Content Manager
          </h1>
          <div className="flex items-center gap-3 mt-2">
            <StatusBadge status={cmsStatus} />
            <Link href="/" target="_blank" className="text-xs text-gold-champagne hover:underline inline-flex items-center gap-1">
              View Live Homepage <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={saving} onClick={() => saveHomepage("draft")} className="aestra-btn-secondary !py-2.5">
            Save Draft
          </button>
          <button type="button" disabled={saving} onClick={() => saveHomepage("published")} className="aestra-btn-primary !py-2.5">
            <Save className="w-4 h-4" /> {saving ? "Publishing..." : "Publish Live"}
          </button>
        </div>
      </div>

      <GoldDivider />

      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/45 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2.5 rounded-[2px]">{err}</p>}

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] rounded-[2px] border transition-colors ${
              tab === t.key
                ? "border-gold-antique bg-emerald-dark text-gold-champagne"
                : "border-border-subtle text-ivory-muted hover:text-ivory"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* HERO */}
      {tab === "hero" && (
        <div className="aestra-card p-6 sm:p-8 space-y-4">
          <h2 className="font-serif text-2xl text-ivory">Hero Section</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="aestra-label">Eyebrow Label</label><input className="aestra-input" value={content.hero.eyebrow} onChange={(e) => setContent({ ...content, hero: { ...content.hero, eyebrow: e.target.value } })} /></div>
            <div><label className="aestra-label">Supporting Tagline</label><input className="aestra-input" value={content.hero.supportingTagline} onChange={(e) => setContent({ ...content, hero: { ...content.hero, supportingTagline: e.target.value } })} /></div>
          </div>
          <div><label className="aestra-label">Main Headline</label><input className="aestra-input" value={content.hero.headline} onChange={(e) => setContent({ ...content, hero: { ...content.hero, headline: e.target.value } })} /></div>
          <div><label className="aestra-label">Subtitle</label><textarea rows={2} className="aestra-input" value={content.hero.subtitle} onChange={(e) => setContent({ ...content, hero: { ...content.hero, subtitle: e.target.value } })} /></div>
          <div><label className="aestra-label">Italic Quote</label><input className="aestra-input" value={content.hero.quote} onChange={(e) => setContent({ ...content, hero: { ...content.hero, quote: e.target.value } })} /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="aestra-label">Primary Button Text</label><input className="aestra-input" value={content.hero.primaryCta} onChange={(e) => setContent({ ...content, hero: { ...content.hero, primaryCta: e.target.value } })} /></div>
            <div><label className="aestra-label">Secondary Button Text</label><input className="aestra-input" value={content.hero.secondaryCta} onChange={(e) => setContent({ ...content, hero: { ...content.hero, secondaryCta: e.target.value } })} /></div>
            <div><label className="aestra-label">Background Image URL</label><input className="aestra-input" value={content.hero.imageUrl} onChange={(e) => setContent({ ...content, hero: { ...content.hero, imageUrl: e.target.value } })} /></div>
          </div>
        </div>
      )}

      {/* INTRO */}
      {tab === "intro" && (
        <div className="aestra-card p-6 sm:p-8 space-y-5">
          <h2 className="font-serif text-2xl text-ivory">Introduction Section</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.intro.eyebrow} onChange={(e) => setContent({ ...content, intro: { ...content.intro, eyebrow: e.target.value } })} /></div>
            <div><label className="aestra-label">Heading</label><input className="aestra-input" value={content.intro.heading} onChange={(e) => setContent({ ...content, intro: { ...content.intro, heading: e.target.value } })} /></div>
          </div>
          <div><label className="aestra-label">Description</label><textarea rows={2} className="aestra-input" value={content.intro.description} onChange={(e) => setContent({ ...content, intro: { ...content.intro, description: e.target.value } })} /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {content.intro.features.map((f, i) => (
              <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-3 rounded-[2px]">
                <input className="aestra-input !text-xs" value={f.label} onChange={(e) => { const next = [...content.intro.features]; next[i] = { ...f, label: e.target.value }; setContent({ ...content, intro: { ...content.intro, features: next } }); }} />
                <input className="aestra-input" value={f.title} onChange={(e) => { const next = [...content.intro.features]; next[i] = { ...f, title: e.target.value }; setContent({ ...content, intro: { ...content.intro, features: next } }); }} />
                <textarea rows={3} className="aestra-input !text-xs" value={f.desc} onChange={(e) => { const next = [...content.intro.features]; next[i] = { ...f, desc: e.target.value }; setContent({ ...content, intro: { ...content.intro, features: next } }); }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHALLENGES */}
      {tab === "challenges" && (
        <div className="aestra-card p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.challenges.eyebrow} onChange={(e) => setContent({ ...content, challenges: { ...content.challenges, eyebrow: e.target.value } })} /></div>
            <div><label className="aestra-label">Heading</label><input className="aestra-input" value={content.challenges.heading} onChange={(e) => setContent({ ...content, challenges: { ...content.challenges, heading: e.target.value } })} /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.challenges.items.map((item, i) => (
              <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                <div className="grid grid-cols-4 gap-2">
                  <input className="aestra-input" value={item.num} onChange={(e) => { const next = [...content.challenges.items]; next[i] = { ...item, num: e.target.value }; setContent({ ...content, challenges: { ...content.challenges, items: next } }); }} />
                  <input className="aestra-input col-span-3" value={item.title} onChange={(e) => { const next = [...content.challenges.items]; next[i] = { ...item, title: e.target.value }; setContent({ ...content, challenges: { ...content.challenges, items: next } }); }} />
                </div>
                <textarea rows={2} className="aestra-input !text-xs" value={item.desc} onChange={(e) => { const next = [...content.challenges.items]; next[i] = { ...item, desc: e.target.value }; setContent({ ...content, challenges: { ...content.challenges, items: next } }); }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WORKFLOW */}
      {tab === "workflow" && (
        <div className="aestra-card p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.workflow.eyebrow} onChange={(e) => setContent({ ...content, workflow: { ...content.workflow, eyebrow: e.target.value } })} /></div>
            <div><label className="aestra-label">Heading</label><input className="aestra-input" value={content.workflow.heading} onChange={(e) => setContent({ ...content, workflow: { ...content.workflow, heading: e.target.value } })} /></div>
            <div><label className="aestra-label">Button Label</label><input className="aestra-input" value={content.workflow.ctaLabel} onChange={(e) => setContent({ ...content, workflow: { ...content.workflow, ctaLabel: e.target.value } })} /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.workflow.steps.map((s, i) => (
              <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                <div className="grid grid-cols-4 gap-2">
                  <input className="aestra-input" value={s.num} onChange={(e) => { const next = [...content.workflow.steps]; next[i] = { ...s, num: e.target.value }; setContent({ ...content, workflow: { ...content.workflow, steps: next } }); }} />
                  <input className="aestra-input col-span-3" value={s.title} onChange={(e) => { const next = [...content.workflow.steps]; next[i] = { ...s, title: e.target.value }; setContent({ ...content, workflow: { ...content.workflow, steps: next } }); }} />
                </div>
                <textarea rows={2} className="aestra-input !text-xs" value={s.desc} onChange={(e) => { const next = [...content.workflow.steps]; next[i] = { ...s, desc: e.target.value }; setContent({ ...content, workflow: { ...content.workflow, steps: next } }); }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRUST SPLIT */}
      {tab === "trustSplit" && (
        <div className="aestra-card p-6 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.trustSplit.eyebrow} onChange={(e) => setContent({ ...content, trustSplit: { ...content.trustSplit, eyebrow: e.target.value } })} /></div>
            <div><label className="aestra-label">Button Label</label><input className="aestra-input" value={content.trustSplit.ctaLabel} onChange={(e) => setContent({ ...content, trustSplit: { ...content.trustSplit, ctaLabel: e.target.value } })} /></div>
          </div>
          <div><label className="aestra-label">Heading</label><input className="aestra-input" value={content.trustSplit.heading} onChange={(e) => setContent({ ...content, trustSplit: { ...content.trustSplit, heading: e.target.value } })} /></div>
          <div><label className="aestra-label">Paragraph</label><textarea rows={4} className="aestra-input" value={content.trustSplit.body} onChange={(e) => setContent({ ...content, trustSplit: { ...content.trustSplit, body: e.target.value } })} /></div>
          <div><label className="aestra-label">Image URL</label><input className="aestra-input" value={content.trustSplit.imageUrl} onChange={(e) => setContent({ ...content, trustSplit: { ...content.trustSplit, imageUrl: e.target.value } })} /></div>
        </div>
      )}

      {/* WHO WE SERVE */}
      {tab === "whoWeServe" && (
        <div className="aestra-card p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.whoWeServe.eyebrow} onChange={(e) => setContent({ ...content, whoWeServe: { ...content.whoWeServe, eyebrow: e.target.value } })} /></div>
            <div><label className="aestra-label">Heading</label><input className="aestra-input" value={content.whoWeServe.heading} onChange={(e) => setContent({ ...content, whoWeServe: { ...content.whoWeServe, heading: e.target.value } })} /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.whoWeServe.items.map((item, i) => (
              <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                <input className="aestra-input" value={item.title} onChange={(e) => { const next = [...content.whoWeServe.items]; next[i] = { ...item, title: e.target.value }; setContent({ ...content, whoWeServe: { ...content.whoWeServe, items: next } }); }} />
                <textarea rows={2} className="aestra-input !text-xs" value={item.desc} onChange={(e) => { const next = [...content.whoWeServe.items]; next[i] = { ...item, desc: e.target.value }; setContent({ ...content, whoWeServe: { ...content.whoWeServe, items: next } }); }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SERVICES */}
      {tab === "services" && (
        <div className="aestra-card p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.services.eyebrow} onChange={(e) => setContent({ ...content, services: { ...content.services, eyebrow: e.target.value } })} /></div>
            <div><label className="aestra-label">Heading</label><input className="aestra-input" value={content.services.heading} onChange={(e) => setContent({ ...content, services: { ...content.services, heading: e.target.value } })} /></div>
            <div><label className="aestra-label">Link Label</label><input className="aestra-input" value={content.services.ctaLabel} onChange={(e) => setContent({ ...content, services: { ...content.services, ctaLabel: e.target.value } })} /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.services.items.map((svc, i) => (
              <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                <input className="aestra-input" value={svc.title} onChange={(e) => { const next = [...content.services.items]; next[i] = { ...svc, title: e.target.value }; setContent({ ...content, services: { ...content.services, items: next } }); }} />
                <textarea rows={2} className="aestra-input !text-xs" value={svc.desc} onChange={(e) => { const next = [...content.services.items]; next[i] = { ...svc, desc: e.target.value }; setContent({ ...content, services: { ...content.services, items: next } }); }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WHY AESTRA */}
      {tab === "whyAestra" && (
        <div className="aestra-card p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.whyAestra.eyebrow} onChange={(e) => setContent({ ...content, whyAestra: { ...content.whyAestra, eyebrow: e.target.value } })} /></div>
            <div><label className="aestra-label">Heading</label><input className="aestra-input" value={content.whyAestra.heading} onChange={(e) => setContent({ ...content, whyAestra: { ...content.whyAestra, heading: e.target.value } })} /></div>
            <div><label className="aestra-label">Image URL</label><input className="aestra-input" value={content.whyAestra.imageUrl} onChange={(e) => setContent({ ...content, whyAestra: { ...content.whyAestra, imageUrl: e.target.value } })} /></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {content.whyAestra.points.map((pt, i) => (
              <input key={i} className="aestra-input" value={pt} onChange={(e) => { const next = [...content.whyAestra.points]; next[i] = e.target.value; setContent({ ...content, whyAestra: { ...content.whyAestra, points: next } }); }} />
            ))}
          </div>
        </div>
      )}

      {/* BENEFITS */}
      {tab === "benefits" && (
        <div className="aestra-card p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.benefits.eyebrow} onChange={(e) => setContent({ ...content, benefits: { ...content.benefits, eyebrow: e.target.value } })} /></div>
            <div><label className="aestra-label">Heading</label><input className="aestra-input" value={content.benefits.heading} onChange={(e) => setContent({ ...content, benefits: { ...content.benefits, heading: e.target.value } })} /></div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {content.benefits.columns.map((col, ci) => (
              <div key={ci} className="border border-border-subtle bg-forest-deep p-4 space-y-3 rounded-[2px]">
                <input className="aestra-input" value={col.heading} onChange={(e) => { const next = [...content.benefits.columns]; next[ci] = { ...col, heading: e.target.value }; setContent({ ...content, benefits: { ...content.benefits, columns: next } }); }} />
                <input className="aestra-input !text-xs" value={col.tagline} onChange={(e) => { const next = [...content.benefits.columns]; next[ci] = { ...col, tagline: e.target.value }; setContent({ ...content, benefits: { ...content.benefits, columns: next } }); }} />
                {col.items.map((it, ii) => (
                  <input key={ii} className="aestra-input !text-xs" value={it} onChange={(e) => { const next = [...content.benefits.columns]; const items = [...col.items]; items[ii] = e.target.value; next[ci] = { ...col, items }; setContent({ ...content, benefits: { ...content.benefits, columns: next } }); }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* JOIN CTAs */}
      {tab === "joinCta" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="aestra-card p-6 space-y-3">
            <h3 className="font-serif text-xl text-ivory">Operator Panel</h3>
            <input className="aestra-input" value={content.joinCta.operatorEyebrow} onChange={(e) => setContent({ ...content, joinCta: { ...content.joinCta, operatorEyebrow: e.target.value } })} />
            <input className="aestra-input" value={content.joinCta.operatorHeading} onChange={(e) => setContent({ ...content, joinCta: { ...content.joinCta, operatorHeading: e.target.value } })} />
            <textarea rows={3} className="aestra-input !text-xs" value={content.joinCta.operatorDesc} onChange={(e) => setContent({ ...content, joinCta: { ...content.joinCta, operatorDesc: e.target.value } })} />
            <input className="aestra-input" value={content.joinCta.operatorCta} onChange={(e) => setContent({ ...content, joinCta: { ...content.joinCta, operatorCta: e.target.value } })} />
          </div>
          <div className="aestra-card p-6 space-y-3">
            <h3 className="font-serif text-xl text-ivory">Professional Panel</h3>
            <input className="aestra-input" value={content.joinCta.crewEyebrow} onChange={(e) => setContent({ ...content, joinCta: { ...content.joinCta, crewEyebrow: e.target.value } })} />
            <input className="aestra-input" value={content.joinCta.crewHeading} onChange={(e) => setContent({ ...content, joinCta: { ...content.joinCta, crewHeading: e.target.value } })} />
            <textarea rows={3} className="aestra-input !text-xs" value={content.joinCta.crewDesc} onChange={(e) => setContent({ ...content, joinCta: { ...content.joinCta, crewDesc: e.target.value } })} />
            <input className="aestra-input" value={content.joinCta.crewCta} onChange={(e) => setContent({ ...content, joinCta: { ...content.joinCta, crewCta: e.target.value } })} />
          </div>
        </div>
      )}

      {/* VISION */}
      {tab === "vision" && (
        <div className="aestra-card p-6 sm:p-8 space-y-4">
          <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.vision.eyebrow} onChange={(e) => setContent({ ...content, vision: { ...content.vision, eyebrow: e.target.value } })} /></div>
          <div><label className="aestra-label">Vision Statement</label><textarea rows={4} className="aestra-input" value={content.vision.statement} onChange={(e) => setContent({ ...content, vision: { ...content.vision, statement: e.target.value } })} /></div>
          <div><label className="aestra-label">Attribution Tagline</label><input className="aestra-input" value={content.vision.attribution} onChange={(e) => setContent({ ...content, vision: { ...content.vision, attribution: e.target.value } })} /></div>
        </div>
      )}

      {/* FINAL CTA */}
      {tab === "finalCta" && (
        <div className="aestra-card p-6 sm:p-8 space-y-4">
          <div><label className="aestra-label">Eyebrow</label><input className="aestra-input" value={content.finalCta.eyebrow} onChange={(e) => setContent({ ...content, finalCta: { ...content.finalCta, eyebrow: e.target.value } })} /></div>
          <div><label className="aestra-label">Heading</label><input className="aestra-input" value={content.finalCta.heading} onChange={(e) => setContent({ ...content, finalCta: { ...content.finalCta, heading: e.target.value } })} /></div>
          <div><label className="aestra-label">Subtitle</label><textarea rows={2} className="aestra-input" value={content.finalCta.subtitle} onChange={(e) => setContent({ ...content, finalCta: { ...content.finalCta, subtitle: e.target.value } })} /></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="aestra-label">Primary Button</label><input className="aestra-input" value={content.finalCta.primaryCta} onChange={(e) => setContent({ ...content, finalCta: { ...content.finalCta, primaryCta: e.target.value } })} /></div>
            <div><label className="aestra-label">Secondary Button</label><input className="aestra-input" value={content.finalCta.secondaryCta} onChange={(e) => setContent({ ...content, finalCta: { ...content.finalCta, secondaryCta: e.target.value } })} /></div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      {tab === "footer" && (
        <div className="aestra-card p-6 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="aestra-label">Tagline</label><input className="aestra-input" value={content.footer.tagline} onChange={(e) => setContent({ ...content, footer: { ...content.footer, tagline: e.target.value } })} /></div>
            <div><label className="aestra-label">Bottom Tagline</label><input className="aestra-input" value={content.footer.bottomTagline} onChange={(e) => setContent({ ...content, footer: { ...content.footer, bottomTagline: e.target.value } })} /></div>
          </div>
          <div><label className="aestra-label">Company Description</label><textarea rows={3} className="aestra-input" value={content.footer.description} onChange={(e) => setContent({ ...content, footer: { ...content.footer, description: e.target.value } })} /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="aestra-label">Enquiries Email</label><input className="aestra-input" value={content.footer.email} onChange={(e) => setContent({ ...content, footer: { ...content.footer, email: e.target.value } })} /></div>
            <div><label className="aestra-label">Website Display Text</label><input className="aestra-input" value={content.footer.websiteText} onChange={(e) => setContent({ ...content, footer: { ...content.footer, websiteText: e.target.value } })} /></div>
            <div><label className="aestra-label">Copyright Line</label><input className="aestra-input" value={content.footer.copyright} onChange={(e) => setContent({ ...content, footer: { ...content.footer, copyright: e.target.value } })} /></div>
          </div>
        </div>
      )}

      {/* FAQs */}
      {tab === "faqs" && (
        <div className="aestra-card p-6 space-y-5">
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
          <div className="divide-y divide-border-subtle pt-3">
            {faqs.map((f, i) => (
              <div key={String(f.id ?? i)} className="py-3 text-xs">
                <p className="text-gold-metallic uppercase tracking-[0.16em] text-[10px]">{String(f.category)}</p>
                <p className="text-ivory font-medium mt-1">{String(f.question)}</p>
                <p className="text-ivory-muted mt-1">{String(f.answer)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
