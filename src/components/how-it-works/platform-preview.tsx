"use client";

import { useState } from "react";
import {
  Search,
  ShieldCheck,
  CalendarCheck2,
  FileCheck2,
  Lock,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";

const TRACKS = {
  operator: {
    eyebrow: "Operator Workspace",
    title: "Source, Compare, and Lock Flight Crew",
    desc: "Manage every crew requirement from initial posting through terms agreement, verification sign-off, and payment confirmation inside one disciplined portal.",
    cards: [
      {
        icon: Search,
        label: "Structured Discovery",
        title: "Filter by Type Rating & Currency",
        detail: "Search approved professionals across category, aircraft model, region, hours, and real-time availability dates.",
      },
      {
        icon: ShieldCheck,
        label: "Match Transparency",
        title: "Weighted Fit Without Safety Shortcuts",
        detail: "See why a candidate matches while mandatory document expiries and schedule conflicts remain hard blockers.",
      },
      {
        icon: CalendarCheck2,
        label: "Lifecycle Control",
        title: "Conflict-Protected Bookings",
        detail: "Agree commercial terms, lock dates without double-booking risk, and retain complete audit records per mission.",
      },
    ],
    checklist: [
      "Private requirement drafts and application tracking",
      "Side-by-side crew comparisons and saved shortlists",
      "Direct encrypted messaging with shortlisted candidates",
      "Structured invoicing and payment status records",
    ],
  },
  crew: {
    eyebrow: "Professional Portal",
    title: "One Discreet Dossier. Complete Control.",
    desc: "Maintain verified aviation credentials, manage document expiry dates, and respond to flexible missions on your schedule — without exposing sensitive personal data publicly.",
    cards: [
      {
        icon: Lock,
        label: "Privacy First",
        title: "Masked Public Listings",
        detail: "Licence numbers, passports, and medical certificates live inside private encrypted storage — never exposed in public search.",
      },
      {
        icon: FileCheck2,
        label: "Expiry Tracking",
        title: "Renewal Reminders Ahead of Time",
        detail: "Track every licence, type rating, recurrent sim check, and medical certificate with status history and replacement uploads.",
      },
      {
        icon: CreditCard,
        label: "Assignment Flow",
        title: "Applications to Settlements",
        detail: "Update availability dates, apply to matching opportunities, confirm assignments, and download statements.",
      },
    ],
    checklist: [
      "Dedicated Captain, First Officer, Cabin Crew & Specialist profiles",
      "Availability calendar with confirmed-mission conflict protection",
      "Clear document statuses: Submitted, Under Review, Verified",
      "Direct notifications for new invitations and status updates",
    ],
  },
};

export function PlatformPreview() {
  const [mode, setMode] = useState<"operator" | "crew">("operator");
  const active = TRACKS[mode];

  return (
    <section className="space-y-7 sm:space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <Eyebrow>Inside the Platform</Eyebrow>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-light text-ivory mt-2.5 lg:whitespace-nowrap">
            Built for Operators and Flight Crews
          </h2>
          <GoldDivider className="mt-5" />
        </div>

        <div className="inline-flex border border-border-subtle rounded-[2px] overflow-hidden self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setMode("operator")}
            className={cn(
              "px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] transition-colors",
              mode === "operator"
                ? "bg-gold-antique text-forest-deep font-semibold"
                : "bg-forest-deep text-ivory-muted hover:text-ivory"
            )}
          >
            For Operators
          </button>
          <button
            type="button"
            onClick={() => setMode("crew")}
            className={cn(
              "px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] transition-colors",
              mode === "crew"
                ? "bg-gold-antique text-forest-deep font-semibold"
                : "bg-forest-deep text-ivory-muted hover:text-ivory"
            )}
          >
            For Pilots &amp; Crew
          </button>
        </div>
      </div>

      <div className="luxury-frame bg-gradient-to-br from-emerald-dark via-forest-rich to-forest-deep p-6 sm:p-8 lg:p-10 space-y-6 sm:space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic">
            {active.eyebrow}
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl text-ivory">{active.title}</h3>
          <p className="text-sm text-ivory-muted leading-relaxed">{active.desc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {active.cards.map((card) => (
            <div
              key={card.title}
              className="border border-border-subtle bg-forest-deep/80 p-5 rounded-[2px] space-y-2.5"
            >
              <card.icon className="w-5 h-5 text-gold-metallic stroke-[1.5]" />
              <p className="text-[10px] uppercase tracking-[0.16em] text-gold-champagne/80">
                {card.label}
              </p>
              <h4 className="font-serif text-xl text-ivory">{card.title}</h4>
              <p className="text-xs text-ivory-muted leading-relaxed">{card.detail}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border-subtle pt-5">
          {active.checklist.map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-ivory-muted">
              <CheckCircle2 className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
