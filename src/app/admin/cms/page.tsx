"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Eyebrow, GoldDivider, StatusBadge } from "@/components/ui/brand-primitives";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  mergeHomepageContent,
  type HomepageContent,
} from "@/lib/cms/homepage-schema";
import { ExternalLink, Save, Pencil, Trash2, Check, X } from "lucide-react";
import { CmsMenuEditor } from "@/components/admin/cms-menu-editor";

type PageTab =
  | "home"
  | "navigation"
  | "about"
  | "services"
  | "operators"
  | "aircraft"
  | "howItWorks"
  | "careers"
  | "contact"
  | "faqFooter";

type HomeSection =
  | "hero"
  | "workflow"
  | "trustSplit"
  | "whoWeServe"
  | "aircraftStrip"
  | "crewSection"
  | "finalCta";

const PAGE_TABS: Array<{ key: PageTab; label: string; href: string }> = [
  { key: "home", label: "Home", href: "/" },
  { key: "navigation", label: "Navigation", href: "/" },
  { key: "about", label: "About", href: "/about" },
  { key: "services", label: "Services", href: "/services" },
  { key: "operators", label: "Operators", href: "/operators" },
  { key: "aircraft", label: "Aircraft", href: "/aircraft" },
  { key: "howItWorks", label: "How It Works", href: "/how-it-works" },
  { key: "careers", label: "Careers", href: "/careers" },
  { key: "contact", label: "Contact", href: "/contact" },
  { key: "faqFooter", label: "FAQ & Footer", href: "/faq" },
];

const HOME_SECTIONS: Array<{ key: HomeSection; label: string }> = [
  { key: "hero", label: "Hero" },
  { key: "workflow", label: "Workflow (6)" },
  { key: "trustSplit", label: "Trust Split" },
  { key: "whoWeServe", label: "Who We Serve" },
  { key: "aircraftStrip", label: "Fleet Strip" },
  { key: "crewSection", label: "Pilots & Crew" },
  { key: "finalCta", label: "Final CTA" },
];

function Field({
  label,
  value,
  onChange,
  rows,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="aestra-label">{label}</label>
      {rows ? (
        <textarea
          rows={rows}
          className="aestra-input !text-xs sm:!text-sm"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className="aestra-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

export default function AdminWebsiteCmsPage() {
  const [content, setContent] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [cmsStatus, setCmsStatus] = useState<"published" | "draft">("published");
  const [faqs, setFaqs] = useState<Array<Record<string, unknown>>>([]);
  const [newFaq, setNewFaq] = useState({ category: "general", question: "", answer: "" });
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [editFaq, setEditFaq] = useState({
    category: "general",
    question: "",
    answer: "",
    sortOrder: 0,
    isPublished: true,
  });
  const [pageTab, setPageTab] = useState<PageTab>("home");
  const [homeSec, setHomeSec] = useState<HomeSection>("hero");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/cms?includeDrafts=true");
    const d = await res.json();
    const fullSec = (d.sections || []).find(
      (s: { sectionKey: string }) => s.sectionKey === "homepage_full"
    );
    if (fullSec?.body) {
      setContent(mergeHomepageContent(fullSec.body));
      setCmsStatus(fullSec.status === "draft" ? "draft" : "published");
    }
    setFaqs(d.faqs || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updatePages = (patch: Partial<HomepageContent["pages"]>) =>
    setContent((prev) => ({ ...prev, pages: { ...prev.pages, ...patch } }));

  async function saveAll(status: "published" | "draft") {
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
          ? "Published live across all public pages on www.aestrajets.com."
          : "Saved as draft."
      );
    }
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!newFaq.question || !newFaq.answer) return;
    setMsg("");
    setErr("");
    const res = await fetch("/api/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "faq", ...newFaq, sortOrder: faqs.length + 1, isPublished: true }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error || "Failed to add FAQ.");
    else {
      setNewFaq({ category: "general", question: "", answer: "" });
      setMsg("FAQ published.");
      load();
    }
  }

  function startEditFaq(f: Record<string, unknown>) {
    setEditingFaqId(String(f.id));
    setEditFaq({
      category: String(f.category || "general"),
      question: String(f.question || ""),
      answer: String(f.answer || ""),
      sortOrder: Number(f.sort_order ?? 0),
      isPublished: f.is_published !== false && f.is_published !== 0,
    });
  }

  async function saveEditFaq() {
    if (!editingFaqId || !editFaq.question || !editFaq.answer) return;
    setMsg("");
    setErr("");
    const res = await fetch("/api/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "faq", id: editingFaqId, ...editFaq }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error || "Failed to update FAQ.");
    else {
      setEditingFaqId(null);
      setMsg("FAQ updated.");
      load();
    }
  }

  async function deleteFaq(id: string) {
    if (!window.confirm("Delete this FAQ permanently?")) return;
    setMsg("");
    setErr("");
    const res = await fetch(`/api/cms?kind=faq&id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const out = await res.json();
    if (!res.ok) setErr(out.error || "Failed to delete FAQ.");
    else {
      setMsg("FAQ deleted.");
      load();
    }
  }

  const activePageMeta = PAGE_TABS.find((t) => t.key === pageTab) || PAGE_TABS[0];
  const p = content.pages;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Eyebrow>Website Editor</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
            Website Content Manager
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <StatusBadge status={cmsStatus} />
            <Link
              href={activePageMeta.href}
              target="_blank"
              className="text-xs text-gold-champagne hover:underline inline-flex items-center gap-1"
            >
              Open Live {activePageMeta.label} Page <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={saving} onClick={() => saveAll("draft")} className="aestra-btn-secondary !py-2.5">
            Save Draft
          </button>
          <button type="button" disabled={saving} onClick={() => saveAll("published")} className="aestra-btn-primary !py-2.5">
            <Save className="w-4 h-4" /> {saving ? "Publishing..." : "Publish Live"}
          </button>
        </div>
      </div>

      <GoldDivider />

      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/45 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2.5 rounded-[2px]">{err}</p>}

      {/* Primary Page Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        {PAGE_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setPageTab(t.key)}
            className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.13em] rounded-[2px] border transition-colors ${
              pageTab === t.key
                ? "border-gold-antique bg-gold-antique text-forest-deep font-semibold"
                : "border-border-subtle text-ivory-muted hover:text-ivory"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ================= HOME PAGE ================= */}
      {pageTab === "home" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {HOME_SECTIONS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setHomeSec(s.key)}
                className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] rounded-[2px] border transition-colors ${
                  homeSec === s.key
                    ? "border-gold-antique bg-emerald-dark text-gold-champagne"
                    : "border-border-subtle text-ivory-muted hover:text-ivory"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {homeSec === "hero" && (
            <div className="aestra-card p-6 space-y-4">
              <h2 className="font-serif text-2xl text-ivory">Home · Hero</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Eyebrow Label" value={content.hero.eyebrow} onChange={(v) => setContent({ ...content, hero: { ...content.hero, eyebrow: v } })} />
                <Field label="Supporting Tagline" value={content.hero.supportingTagline} onChange={(v) => setContent({ ...content, hero: { ...content.hero, supportingTagline: v } })} />
              </div>
              <Field label="Main Headline" value={content.hero.headline} onChange={(v) => setContent({ ...content, hero: { ...content.hero, headline: v } })} />
              <Field label="Subtitle" rows={2} value={content.hero.subtitle} onChange={(v) => setContent({ ...content, hero: { ...content.hero, subtitle: v } })} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="Primary Button" value={content.hero.primaryCta} onChange={(v) => setContent({ ...content, hero: { ...content.hero, primaryCta: v } })} />
                <Field label="Secondary Button" value={content.hero.secondaryCta} onChange={(v) => setContent({ ...content, hero: { ...content.hero, secondaryCta: v } })} />
                <Field label="Background Image URL" value={content.hero.imageUrl} onChange={(v) => setContent({ ...content, hero: { ...content.hero, imageUrl: v } })} />
              </div>
            </div>
          )}

          {homeSec === "workflow" && (
            <div className="aestra-card p-6 space-y-5">
              <h2 className="font-serif text-2xl text-ivory">Home &amp; How It Works · 6-Stage Workflow</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="Eyebrow" value={content.workflow.eyebrow} onChange={(v) => setContent({ ...content, workflow: { ...content.workflow, eyebrow: v } })} />
                <Field label="Heading" value={content.workflow.heading} onChange={(v) => setContent({ ...content, workflow: { ...content.workflow, heading: v } })} />
                <Field label="Button Label" value={content.workflow.ctaLabel} onChange={(v) => setContent({ ...content, workflow: { ...content.workflow, ctaLabel: v } })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {content.workflow.steps.map((s, i) => (
                  <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                    <Field label={`Stage ${String(i + 1).padStart(2, "0")} Title`} value={s.title} onChange={(v) => { const next = [...content.workflow.steps]; next[i] = { ...s, title: v }; setContent({ ...content, workflow: { ...content.workflow, steps: next } }); }} />
                    <Field label="Description (How It Works page)" rows={2} value={s.desc} onChange={(v) => { const next = [...content.workflow.steps]; next[i] = { ...s, desc: v }; setContent({ ...content, workflow: { ...content.workflow, steps: next } }); }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {homeSec === "trustSplit" && (
            <div className="aestra-card p-6 space-y-4">
              <h2 className="font-serif text-2xl text-ivory">Home · Trust Split</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Eyebrow" value={content.trustSplit.eyebrow} onChange={(v) => setContent({ ...content, trustSplit: { ...content.trustSplit, eyebrow: v } })} />
                <Field label="Button Label" value={content.trustSplit.ctaLabel} onChange={(v) => setContent({ ...content, trustSplit: { ...content.trustSplit, ctaLabel: v } })} />
              </div>
              <Field label="Heading" value={content.trustSplit.heading} onChange={(v) => setContent({ ...content, trustSplit: { ...content.trustSplit, heading: v } })} />
              <Field label="Short Body Text" rows={3} value={content.trustSplit.body} onChange={(v) => setContent({ ...content, trustSplit: { ...content.trustSplit, body: v } })} />
              <Field label="Image URL" value={content.trustSplit.imageUrl} onChange={(v) => setContent({ ...content, trustSplit: { ...content.trustSplit, imageUrl: v } })} />
            </div>
          )}

          {homeSec === "whoWeServe" && (
            <div className="aestra-card p-6 space-y-5">
              <h2 className="font-serif text-2xl text-ivory">Home · Who We Serve (6 Categories)</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Eyebrow" value={content.whoWeServe.eyebrow} onChange={(v) => setContent({ ...content, whoWeServe: { ...content.whoWeServe, eyebrow: v } })} />
                <Field label="Heading" value={content.whoWeServe.heading} onChange={(v) => setContent({ ...content, whoWeServe: { ...content.whoWeServe, heading: v } })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {content.whoWeServe.items.map((item, i) => (
                  <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                    <Field label={`Category ${i + 1}`} value={item.title} onChange={(v) => { const next = [...content.whoWeServe.items]; next[i] = { ...item, title: v }; setContent({ ...content, whoWeServe: { ...content.whoWeServe, items: next } }); }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {homeSec === "aircraftStrip" && (
            <div className="aestra-card p-6 space-y-5">
              <h2 className="font-serif text-2xl text-ivory">Home · Fleet Classes Strip</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="Eyebrow" value={p.homeAircraftStrip.eyebrow} onChange={(v) => updatePages({ homeAircraftStrip: { ...p.homeAircraftStrip, eyebrow: v } })} />
                <Field label="Heading" value={p.homeAircraftStrip.heading} onChange={(v) => updatePages({ homeAircraftStrip: { ...p.homeAircraftStrip, heading: v } })} />
                <Field label="Button Label" value={p.homeAircraftStrip.ctaLabel} onChange={(v) => updatePages({ homeAircraftStrip: { ...p.homeAircraftStrip, ctaLabel: v } })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {p.homeAircraftStrip.items.map((ac, i) => (
                  <div key={ac.id} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                    <Field label={`Card ${i + 1} Title`} value={ac.title} onChange={(v) => { const next = [...p.homeAircraftStrip.items]; next[i] = { ...ac, title: v }; updatePages({ homeAircraftStrip: { ...p.homeAircraftStrip, items: next } }); }} />
                    <Field label="Image URL" value={ac.imageUrl} onChange={(v) => { const next = [...p.homeAircraftStrip.items]; next[i] = { ...ac, imageUrl: v }; updatePages({ homeAircraftStrip: { ...p.homeAircraftStrip, items: next } }); }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {homeSec === "crewSection" && (
            <div className="aestra-card p-6 space-y-5">
              <h2 className="font-serif text-2xl text-ivory">Home · For Pilots &amp; Cabin Crew</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Eyebrow" value={p.homeCrewSection.eyebrow} onChange={(v) => updatePages({ homeCrewSection: { ...p.homeCrewSection, eyebrow: v } })} />
                <Field label="Heading" value={p.homeCrewSection.heading} onChange={(v) => updatePages({ homeCrewSection: { ...p.homeCrewSection, heading: v } })} />
              </div>
              <Field label="Description" rows={3} value={p.homeCrewSection.body} onChange={(v) => updatePages({ homeCrewSection: { ...p.homeCrewSection, body: v } })} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="CTA Button Label" value={p.homeCrewSection.ctaLabel} onChange={(v) => updatePages({ homeCrewSection: { ...p.homeCrewSection, ctaLabel: v } })} />
                <Field label="Right Box Heading" value={p.homeCrewSection.boxHeading} onChange={(v) => updatePages({ homeCrewSection: { ...p.homeCrewSection, boxHeading: v } })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                  <p className="aestra-label">Role Pills</p>
                  {p.homeCrewSection.roles.map((r, i) => (
                    <input key={i} className="aestra-input !text-xs" value={r} onChange={(e) => { const next = [...p.homeCrewSection.roles]; next[i] = e.target.value; updatePages({ homeCrewSection: { ...p.homeCrewSection, roles: next } }); }} />
                  ))}
                </div>
                <div className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                  <p className="aestra-label">5 Career Bullet Points</p>
                  {(content.benefits.columns[1]?.items || []).map((it, ii) => (
                    <input key={ii} className="aestra-input !text-xs" value={it} onChange={(e) => { const next = [...content.benefits.columns]; const items = [...next[1].items]; items[ii] = e.target.value; next[1] = { ...next[1], items }; setContent({ ...content, benefits: { ...content.benefits, columns: next } }); }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {homeSec === "finalCta" && (
            <div className="aestra-card p-6 space-y-4">
              <h2 className="font-serif text-2xl text-ivory">Home · Final Call-to-Action Banner</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Eyebrow" value={content.finalCta.eyebrow} onChange={(v) => setContent({ ...content, finalCta: { ...content.finalCta, eyebrow: v } })} />
                <Field label="Heading" value={content.finalCta.heading} onChange={(v) => setContent({ ...content, finalCta: { ...content.finalCta, heading: v } })} />
              </div>
              <Field label="Subtitle" rows={2} value={content.finalCta.subtitle} onChange={(v) => setContent({ ...content, finalCta: { ...content.finalCta, subtitle: v } })} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Primary Button (links to /contact)" value={content.finalCta.primaryCta} onChange={(v) => setContent({ ...content, finalCta: { ...content.finalCta, primaryCta: v } })} />
                <Field label="Secondary Button (opens Brochure PDF)" value={content.finalCta.secondaryCta} onChange={(v) => setContent({ ...content, finalCta: { ...content.finalCta, secondaryCta: v } })} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= NAVIGATION & MENUS ================= */}
      {pageTab === "navigation" && (
        <div className="space-y-5">
          <CmsMenuEditor
            title="Top Navigation Bar"
            hint="Use ↑ / ↓ to reorder pages, toggle Shown/Hidden, rename labels, or add custom links. Changes apply live after Publish."
            links={p.navigation.headerLinks}
            onChange={(headerLinks) =>
              updatePages({ navigation: { ...p.navigation, headerLinks } })
            }
          />
          <CmsMenuEditor
            title="Footer · Company Column"
            hint="Control the heading, order, and visibility of links in the Company footer column (including FAQ)."
            headingLabel="Column Heading"
            headingValue={p.navigation.footerCompanyHeading}
            onHeadingChange={(footerCompanyHeading) =>
              updatePages({ navigation: { ...p.navigation, footerCompanyHeading } })
            }
            links={p.navigation.footerCompanyLinks}
            onChange={(footerCompanyLinks) =>
              updatePages({ navigation: { ...p.navigation, footerCompanyLinks } })
            }
          />
          <CmsMenuEditor
            title="Footer · Legal & Governance Column"
            hint="Control the heading, order, and visibility of legal policy links in the footer."
            headingLabel="Column Heading"
            headingValue={p.navigation.footerLegalHeading}
            onHeadingChange={(footerLegalHeading) =>
              updatePages({ navigation: { ...p.navigation, footerLegalHeading } })
            }
            links={p.navigation.footerLegalLinks}
            onChange={(footerLegalLinks) =>
              updatePages({ navigation: { ...p.navigation, footerLegalLinks } })
            }
          />
        </div>
      )}

      {/* ================= ABOUT PAGE ================= */}
      {pageTab === "about" && (
        <div className="space-y-5">
          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">About · Hero &amp; Story</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Eyebrow" value={p.about.eyebrow} onChange={(v) => updatePages({ about: { ...p.about, eyebrow: v } })} />
              <Field label="Hero Backdrop Image URL" value={p.about.heroImageUrl} onChange={(v) => updatePages({ about: { ...p.about, heroImageUrl: v } })} />
            </div>
            <Field label="Main Heading" value={p.about.heading} onChange={(v) => updatePages({ about: { ...p.about, heading: v } })} />
            <Field label="Hero Intro" rows={2} value={p.about.intro} onChange={(v) => updatePages({ about: { ...p.about, intro: v } })} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Story Paragraph 1" rows={4} value={p.about.storyParagraph1} onChange={(v) => updatePages({ about: { ...p.about, storyParagraph1: v } })} />
              <Field label="Story Paragraph 2" rows={4} value={p.about.storyParagraph2} onChange={(v) => updatePages({ about: { ...p.about, storyParagraph2: v } })} />
            </div>
          </div>

          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">About · Core Principles (4 Cards)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Eyebrow" value={p.about.principlesEyebrow} onChange={(v) => updatePages({ about: { ...p.about, principlesEyebrow: v } })} />
              <Field label="Heading" value={p.about.principlesHeading} onChange={(v) => updatePages({ about: { ...p.about, principlesHeading: v } })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {p.about.principles.map((pr, i) => (
                <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                  <Field label={`Principle ${i + 1} Title`} value={pr.title} onChange={(v) => { const next = [...p.about.principles]; next[i] = { ...pr, title: v }; updatePages({ about: { ...p.about, principles: next } }); }} />
                  <Field label="Description" rows={2} value={pr.desc} onChange={(v) => { const next = [...p.about.principles]; next[i] = { ...pr, desc: v }; updatePages({ about: { ...p.about, principles: next } }); }} />
                </div>
              ))}
            </div>
          </div>

          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">About · Governance &amp; Vision</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Governance Eyebrow" value={p.about.governanceEyebrow} onChange={(v) => updatePages({ about: { ...p.about, governanceEyebrow: v } })} />
              <Field label="Governance Heading" value={p.about.governanceHeading} onChange={(v) => updatePages({ about: { ...p.about, governanceHeading: v } })} />
              <Field label="Safety Link Label" value={p.about.governanceCtaLabel} onChange={(v) => updatePages({ about: { ...p.about, governanceCtaLabel: v } })} />
            </div>
            <Field label="Governance Summary" rows={2} value={p.about.governanceDesc} onChange={(v) => updatePages({ about: { ...p.about, governanceDesc: v } })} />
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {p.about.governanceTiers.map((t, i) => (
                <input key={i} className="aestra-input !text-xs" value={t} onChange={(e) => { const next = [...p.about.governanceTiers]; next[i] = e.target.value; updatePages({ about: { ...p.about, governanceTiers: next } }); }} />
              ))}
            </div>
            <div className="border-t border-border-subtle pt-4 space-y-3">
              <Field label="Vision Eyebrow" value={content.vision.eyebrow} onChange={(v) => setContent({ ...content, vision: { ...content.vision, eyebrow: v } })} />
              <Field label="Vision Statement" rows={3} value={content.vision.statement} onChange={(v) => setContent({ ...content, vision: { ...content.vision, statement: v } })} />
              <Field label="Vision Attribution" value={content.vision.attribution} onChange={(v) => setContent({ ...content, vision: { ...content.vision, attribution: v } })} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Field label="Primary Button" value={p.about.ctaPrimary} onChange={(v) => updatePages({ about: { ...p.about, ctaPrimary: v } })} />
                <Field label="Secondary Button" value={p.about.ctaSecondary} onChange={(v) => updatePages({ about: { ...p.about, ctaSecondary: v } })} />
                <Field label="Tertiary Button" value={p.about.ctaTertiary} onChange={(v) => updatePages({ about: { ...p.about, ctaTertiary: v } })} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SERVICES PAGE ================= */}
      {pageTab === "services" && (
        <div className="space-y-5">
          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">Services · Header &amp; Pillar Titles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Eyebrow" value={content.services.eyebrow} onChange={(v) => setContent({ ...content, services: { ...content.services, eyebrow: v } })} />
              <Field label="Heading" value={content.services.heading} onChange={(v) => setContent({ ...content, services: { ...content.services, heading: v } })} />
              <Field label="Bottom CTA Button" value={p.servicesMeta.ctaLabel} onChange={(v) => updatePages({ servicesMeta: { ...p.servicesMeta, ctaLabel: v } })} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {p.servicesMeta.pillars.map((pl, i) => (
                <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                  <Field label={`Pillar ${i + 1} Eyebrow`} value={pl.eyebrow} onChange={(v) => { const next = [...p.servicesMeta.pillars]; next[i] = { ...pl, eyebrow: v }; updatePages({ servicesMeta: { ...p.servicesMeta, pillars: next } }); }} />
                  <Field label="Pillar Title" value={pl.title} onChange={(v) => { const next = [...p.servicesMeta.pillars]; next[i] = { ...pl, title: v }; updatePages({ servicesMeta: { ...p.servicesMeta, pillars: next } }); }} />
                </div>
              ))}
            </div>
          </div>

          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">10 Service Cards</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.services.items.map((svc, i) => (
                <div key={svc.slug} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                  <Field label={`Service ${String(i + 1).padStart(2, "0")} Title`} value={svc.title} onChange={(v) => { const next = [...content.services.items]; next[i] = { ...svc, title: v }; setContent({ ...content, services: { ...content.services, items: next } }); }} />
                  <Field label="Description" rows={2} value={svc.desc} onChange={(v) => { const next = [...content.services.items]; next[i] = { ...svc, desc: v }; setContent({ ...content, services: { ...content.services, items: next } }); }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= OPERATORS PAGE ================= */}
      {pageTab === "operators" && (
        <div className="space-y-5">
          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">Operators · Hero</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Eyebrow" value={p.operators.eyebrow} onChange={(v) => updatePages({ operators: { ...p.operators, eyebrow: v } })} />
              <Field label="Heading" value={p.operators.heading} onChange={(v) => updatePages({ operators: { ...p.operators, heading: v } })} />
            </div>
            <Field label="Intro Text" rows={2} value={p.operators.intro} onChange={(v) => updatePages({ operators: { ...p.operators, intro: v } })} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Primary Button" value={p.operators.primaryCta} onChange={(v) => updatePages({ operators: { ...p.operators, primaryCta: v } })} />
              <Field label="Secondary Button" value={p.operators.secondaryCta} onChange={(v) => updatePages({ operators: { ...p.operators, secondaryCta: v } })} />
            </div>
          </div>

          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">Operators · Engagement Models (2 Cards)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Eyebrow" value={p.operators.modelsEyebrow} onChange={(v) => updatePages({ operators: { ...p.operators, modelsEyebrow: v } })} />
              <Field label="Section Heading" value={p.operators.modelsHeading} onChange={(v) => updatePages({ operators: { ...p.operators, modelsHeading: v } })} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {p.operators.models.map((m, mi) => (
                <div key={mi} className="border border-border-subtle bg-forest-deep p-4 space-y-3 rounded-[2px]">
                  <Field label="Eyebrow" value={m.eyebrow} onChange={(v) => { const next = [...p.operators.models]; next[mi] = { ...m, eyebrow: v }; updatePages({ operators: { ...p.operators, models: next } }); }} />
                  <Field label="Title" value={m.title} onChange={(v) => { const next = [...p.operators.models]; next[mi] = { ...m, title: v }; updatePages({ operators: { ...p.operators, models: next } }); }} />
                  <Field label="Summary" rows={2} value={m.summary} onChange={(v) => { const next = [...p.operators.models]; next[mi] = { ...m, summary: v }; updatePages({ operators: { ...p.operators, models: next } }); }} />
                  <Field label="Button Label" value={m.ctaLabel} onChange={(v) => { const next = [...p.operators.models]; next[mi] = { ...m, ctaLabel: v }; updatePages({ operators: { ...p.operators, models: next } }); }} />
                  <div className="space-y-1.5">
                    <p className="aestra-label">Bullet Points</p>
                    {m.points.map((pt, pi) => (
                      <input key={pi} className="aestra-input !text-xs" value={pt} onChange={(e) => { const next = [...p.operators.models]; const pts = [...m.points]; pts[pi] = e.target.value; next[mi] = { ...m, points: pts }; updatePages({ operators: { ...p.operators, models: next } }); }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="aestra-card p-6 space-y-3">
            <Field label="Advantages Heading" value={p.operators.advantagesHeading} onChange={(v) => updatePages({ operators: { ...p.operators, advantagesHeading: v } })} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(content.benefits.columns[0]?.items || []).map((it, ii) => (
                <input key={ii} className="aestra-input !text-xs" value={it} onChange={(e) => { const next = [...content.benefits.columns]; const items = [...next[0].items]; items[ii] = e.target.value; next[0] = { ...next[0], items }; setContent({ ...content, benefits: { ...content.benefits, columns: next } }); }} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= AIRCRAFT PAGE ================= */}
      {pageTab === "aircraft" && (
        <div className="space-y-5">
          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">Aircraft Hub · Hero</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Eyebrow" value={p.aircraft.eyebrow} onChange={(v) => updatePages({ aircraft: { ...p.aircraft, eyebrow: v } })} />
              <Field label="Heading" value={p.aircraft.heading} onChange={(v) => updatePages({ aircraft: { ...p.aircraft, heading: v } })} />
            </div>
            <Field label="Intro Text" rows={2} value={p.aircraft.intro} onChange={(v) => updatePages({ aircraft: { ...p.aircraft, intro: v } })} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Primary Button" value={p.aircraft.primaryCta} onChange={(v) => updatePages({ aircraft: { ...p.aircraft, primaryCta: v } })} />
              <Field label="Secondary Button" value={p.aircraft.secondaryCta} onChange={(v) => updatePages({ aircraft: { ...p.aircraft, secondaryCta: v } })} />
            </div>
          </div>

          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">Aircraft Hub · 4 Category Cards</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {p.aircraft.showcase.map((ac, i) => (
                <div key={ac.id} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                  <Field label="Title" value={ac.title} onChange={(v) => { const next = [...p.aircraft.showcase]; next[i] = { ...ac, title: v }; updatePages({ aircraft: { ...p.aircraft, showcase: next } }); }} />
                  <Field label="Example Models" value={ac.examples} onChange={(v) => { const next = [...p.aircraft.showcase]; next[i] = { ...ac, examples: v }; updatePages({ aircraft: { ...p.aircraft, showcase: next } }); }} />
                  <Field label="Typical Crew Label" value={ac.crew} onChange={(v) => { const next = [...p.aircraft.showcase]; next[i] = { ...ac, crew: v }; updatePages({ aircraft: { ...p.aircraft, showcase: next } }); }} />
                  <Field label="Image URL" value={ac.imageUrl} onChange={(v) => { const next = [...p.aircraft.showcase]; next[i] = { ...ac, imageUrl: v }; updatePages({ aircraft: { ...p.aircraft, showcase: next } }); }} />
                </div>
              ))}
            </div>
          </div>

          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">Aircraft Hub · Explorer Header &amp; Disclaimer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Eyebrow" value={p.aircraft.explorerEyebrow} onChange={(v) => updatePages({ aircraft: { ...p.aircraft, explorerEyebrow: v } })} />
              <Field label="Heading" value={p.aircraft.explorerHeading} onChange={(v) => updatePages({ aircraft: { ...p.aircraft, explorerHeading: v } })} />
            </div>
            <Field label="Description" rows={2} value={p.aircraft.explorerDesc} onChange={(v) => updatePages({ aircraft: { ...p.aircraft, explorerDesc: v } })} />
            <Field label="Indicative Disclaimer" rows={2} value={p.aircraft.explorerDisclaimer} onChange={(v) => updatePages({ aircraft: { ...p.aircraft, explorerDisclaimer: v } })} />
          </div>
        </div>
      )}

      {/* ================= HOW IT WORKS PAGE ================= */}
      {pageTab === "howItWorks" && (
        <div className="space-y-5">
          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">How It Works · Header &amp; Platform Preview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Eyebrow" value={p.howItWorks.eyebrow} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, eyebrow: v } })} />
              <Field label="Primary Button" value={p.howItWorks.primaryCta} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, primaryCta: v } })} />
              <Field label="Secondary Button" value={p.howItWorks.secondaryCta} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, secondaryCta: v } })} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border-subtle pt-4">
              <Field label="Preview Eyebrow" value={p.howItWorks.platformEyebrow} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, platformEyebrow: v } })} />
              <Field label="Preview Heading" value={p.howItWorks.platformHeading} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, platformHeading: v } })} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(["operatorTrack", "crewTrack"] as const).map((tk) => {
                const tr = p.howItWorks[tk];
                return (
                  <div key={tk} className="border border-border-subtle bg-forest-deep p-4 space-y-3 rounded-[2px]">
                    <p className="text-xs font-semibold text-gold-champagne uppercase tracking-[0.14em]">
                      {tk === "operatorTrack" ? "Operator Tab" : "Pilots & Crew Tab"}
                    </p>
                    <Field label="Title" value={tr.title} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, [tk]: { ...tr, title: v } } })} />
                    <Field label="Description" rows={2} value={tr.desc} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, [tk]: { ...tr, desc: v } } })} />
                    {tr.cards.map((cd, ci) => (
                      <div key={ci} className="border border-border-subtle/70 p-3 space-y-1.5 rounded-[2px]">
                        <input className="aestra-input !text-xs" value={cd.title} onChange={(e) => { const next = [...tr.cards]; next[ci] = { ...cd, title: e.target.value }; updatePages({ howItWorks: { ...p.howItWorks, [tk]: { ...tr, cards: next } } }); }} />
                        <textarea rows={2} className="aestra-input !text-xs" value={cd.detail} onChange={(e) => { const next = [...tr.cards]; next[ci] = { ...cd, detail: e.target.value }; updatePages({ howItWorks: { ...p.howItWorks, [tk]: { ...tr, cards: next } } }); }} />
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">How It Works · Safety &amp; Verification (4 Cards)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Eyebrow" value={p.howItWorks.safetyEyebrow} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, safetyEyebrow: v } })} />
              <Field label="Heading" value={p.howItWorks.safetyHeading} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, safetyHeading: v } })} />
            </div>
            <Field label="Intro Paragraph" rows={2} value={p.howItWorks.safetyIntro} onChange={(v) => updatePages({ howItWorks: { ...p.howItWorks, safetyIntro: v } })} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {p.howItWorks.safetySteps.map((st, i) => (
                <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                  <Field label="Step Label" value={st.step} onChange={(v) => { const next = [...p.howItWorks.safetySteps]; next[i] = { ...st, step: v }; updatePages({ howItWorks: { ...p.howItWorks, safetySteps: next } }); }} />
                  <Field label="Title" value={st.title} onChange={(v) => { const next = [...p.howItWorks.safetySteps]; next[i] = { ...st, title: v }; updatePages({ howItWorks: { ...p.howItWorks, safetySteps: next } }); }} />
                  <Field label="Description" rows={2} value={st.desc} onChange={(v) => { const next = [...p.howItWorks.safetySteps]; next[i] = { ...st, desc: v }; updatePages({ howItWorks: { ...p.howItWorks, safetySteps: next } }); }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= CAREERS PAGE ================= */}
      {pageTab === "careers" && (
        <div className="aestra-card p-6 space-y-5">
          <h2 className="font-serif text-2xl text-ivory">Careers Page</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Eyebrow" value={p.careers.eyebrow} onChange={(v) => updatePages({ careers: { ...p.careers, eyebrow: v } })} />
            <Field label="Heading" value={p.careers.heading} onChange={(v) => updatePages({ careers: { ...p.careers, heading: v } })} />
          </div>
          <Field label="Intro Paragraph" rows={2} value={p.careers.intro} onChange={(v) => updatePages({ careers: { ...p.careers, intro: v } })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {p.careers.functions.map((fn, i) => (
              <div key={i} className="border border-border-subtle bg-forest-deep p-4 space-y-2 rounded-[2px]">
                <Field label={`Team ${i + 1} Title`} value={fn.title} onChange={(v) => { const next = [...p.careers.functions]; next[i] = { ...fn, title: v }; updatePages({ careers: { ...p.careers, functions: next } }); }} />
                <Field label="Description" rows={2} value={fn.desc} onChange={(v) => { const next = [...p.careers.functions]; next[i] = { ...fn, desc: v }; updatePages({ careers: { ...p.careers, functions: next } }); }} />
              </div>
            ))}
          </div>
          <div className="border-t border-border-subtle pt-4 space-y-3">
            <Field label="Bottom Box Heading" value={p.careers.boxHeading} onChange={(v) => updatePages({ careers: { ...p.careers, boxHeading: v } })} />
            <Field label="Bottom Box Description" rows={2} value={p.careers.boxDesc} onChange={(v) => updatePages({ careers: { ...p.careers, boxDesc: v } })} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Primary Button" value={p.careers.primaryCta} onChange={(v) => updatePages({ careers: { ...p.careers, primaryCta: v } })} />
              <Field label="Secondary Button" value={p.careers.secondaryCta} onChange={(v) => updatePages({ careers: { ...p.careers, secondaryCta: v } })} />
            </div>
          </div>
        </div>
      )}

      {/* ================= CONTACT PAGE ================= */}
      {pageTab === "contact" && (
        <div className="aestra-card p-6 space-y-4">
          <h2 className="font-serif text-2xl text-ivory">Contact Page</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Eyebrow" value={p.contact.eyebrow} onChange={(v) => updatePages({ contact: { ...p.contact, eyebrow: v } })} />
            <Field label="Heading" value={p.contact.heading} onChange={(v) => updatePages({ contact: { ...p.contact, heading: v } })} />
          </div>
          <Field label="Intro Paragraph" rows={2} value={p.contact.intro} onChange={(v) => updatePages({ contact: { ...p.contact, intro: v } })} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Enquiries Email" value={p.contact.email} onChange={(v) => updatePages({ contact: { ...p.contact, email: v } })} />
            <Field label="Website Text" value={p.contact.websiteText} onChange={(v) => updatePages({ contact: { ...p.contact, websiteText: v } })} />
            <Field label="Response Time Note" value={p.contact.responseTime} onChange={(v) => updatePages({ contact: { ...p.contact, responseTime: v } })} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Brochure Button Label" value={p.contact.brochureCtaLabel} onChange={(v) => updatePages({ contact: { ...p.contact, brochureCtaLabel: v } })} />
            <Field label="Submit Button Label" value={p.contact.submitLabel} onChange={(v) => updatePages({ contact: { ...p.contact, submitLabel: v } })} />
          </div>
          <Field label="Pending Brochure Notice" rows={2} value={p.contact.brochurePendingNote} onChange={(v) => updatePages({ contact: { ...p.contact, brochurePendingNote: v } })} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Confirmation Heading" value={p.contact.sentHeading} onChange={(v) => updatePages({ contact: { ...p.contact, sentHeading: v } })} />
            <Field label="Confirmation Message" value={p.contact.sentMessage} onChange={(v) => updatePages({ contact: { ...p.contact, sentMessage: v } })} />
          </div>
        </div>
      )}

      {/* ================= FAQ & FOOTER ================= */}
      {pageTab === "faqFooter" && (
        <div className="space-y-5">
          {/* Footer */}
          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">Global Footer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Brand Tagline" value={content.footer.tagline} onChange={(v) => setContent({ ...content, footer: { ...content.footer, tagline: v } })} />
              <Field label="Bottom Tagline" value={content.footer.bottomTagline} onChange={(v) => setContent({ ...content, footer: { ...content.footer, bottomTagline: v } })} />
            </div>
            <Field label="Company Description" rows={3} value={content.footer.description} onChange={(v) => setContent({ ...content, footer: { ...content.footer, description: v } })} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Enquiries Email" value={content.footer.email} onChange={(v) => setContent({ ...content, footer: { ...content.footer, email: v } })} />
              <Field label="Website Display Text" value={content.footer.websiteText} onChange={(v) => setContent({ ...content, footer: { ...content.footer, websiteText: v } })} />
              <Field label="Copyright Line" value={content.footer.copyright} onChange={(v) => setContent({ ...content, footer: { ...content.footer, copyright: v } })} />
            </div>
          </div>

          {/* FAQ Header */}
          <div className="aestra-card p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ivory">FAQ Page Header</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Eyebrow" value={p.faqPage.eyebrow} onChange={(v) => updatePages({ faqPage: { ...p.faqPage, eyebrow: v } })} />
              <Field label="Heading" value={p.faqPage.heading} onChange={(v) => updatePages({ faqPage: { ...p.faqPage, heading: v } })} />
            </div>
          </div>

          {/* FAQs Manager */}
          <div className="aestra-card p-6 space-y-5">
            <h2 className="font-serif text-2xl text-ivory">Manage FAQs ({faqs.length})</h2>
            <form onSubmit={addFaq} className="space-y-3 border-b border-border-subtle pb-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select className="aestra-input" value={newFaq.category} onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}>
                  <option value="general">General</option><option value="verification">Verification</option><option value="operators">Operators</option><option value="professionals">Professionals</option><option value="payments">Payments</option>
                </select>
                <input className="aestra-input md:col-span-2" placeholder="Question" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} />
              </div>
              <textarea rows={2} className="aestra-input" placeholder="Answer" value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} />
              <button type="submit" className="aestra-btn-primary !py-2">Add Published FAQ</button>
            </form>

            <div className="divide-y divide-border-subtle">
              {faqs.map((f, i) => {
                const id = String(f.id ?? i);
                const isEditing = editingFaqId === id;
                return (
                  <div key={id} className="py-4 text-xs">
                    {isEditing ? (
                      <div className="space-y-3 bg-forest-deep border border-gold-antique/40 p-4 rounded-[2px]">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <select className="aestra-input" value={editFaq.category} onChange={(e) => setEditFaq({ ...editFaq, category: e.target.value })}>
                            <option value="general">General</option><option value="verification">Verification</option><option value="operators">Operators</option><option value="professionals">Professionals</option><option value="payments">Payments</option>
                          </select>
                          <input className="aestra-input sm:col-span-2" value={editFaq.question} onChange={(e) => setEditFaq({ ...editFaq, question: e.target.value })} />
                          <label className="flex items-center gap-2 text-xs text-ivory-muted px-2">
                            <input type="checkbox" checked={editFaq.isPublished} onChange={(e) => setEditFaq({ ...editFaq, isPublished: e.target.checked })} />
                            Published
                          </label>
                        </div>
                        <textarea rows={3} className="aestra-input" value={editFaq.answer} onChange={(e) => setEditFaq({ ...editFaq, answer: e.target.value })} />
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={saveEditFaq} className="aestra-btn-primary !py-1.5 !px-3 !text-[10px]">
                            <Check className="w-3.5 h-3.5" /> Save
                          </button>
                          <button type="button" onClick={() => setEditingFaqId(null)} className="aestra-btn-secondary !py-1.5 !px-3 !text-[10px]">
                            <X className="w-3.5 h-3.5" /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-gold-metallic uppercase tracking-[0.16em] text-[10px]">{String(f.category)}</p>
                            {(f.is_published === false || f.is_published === 0) && (
                              <span className="text-[9px] uppercase tracking-[0.12em] text-ivory-subtle border border-border-subtle px-1.5 py-0.5 rounded-[2px]">Draft</span>
                            )}
                          </div>
                          <p className="text-ivory font-medium text-sm mt-1">{String(f.question)}</p>
                          <p className="text-ivory-muted mt-1 leading-relaxed">{String(f.answer)}</p>
                        </div>
                        {Boolean(f.id) && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button type="button" onClick={() => startEditFaq(f)} title="Edit FAQ" className="p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button type="button" onClick={() => deleteFaq(String(f.id))} title="Delete FAQ" className="p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-red-300 hover:border-red-700/60 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
