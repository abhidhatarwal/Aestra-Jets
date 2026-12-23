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
import type { SitePagesContent } from "@/lib/cms/homepage-schema";

const OPERATOR_ICONS = [Search, ShieldCheck, CalendarCheck2];
const CREW_ICONS = [Lock, FileCheck2, CreditCard];

export function PlatformPreview({
  copy,
}: {
  copy: SitePagesContent["howItWorks"];
}) {
  const [mode, setMode] = useState<"operator" | "crew">("operator");
  const active = mode === "operator" ? copy.operatorTrack : copy.crewTrack;
  const icons = mode === "operator" ? OPERATOR_ICONS : CREW_ICONS;

  return (
    <section className="space-y-7 sm:space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <Eyebrow>{copy.platformEyebrow}</Eyebrow>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-light text-ivory mt-2.5 lg:whitespace-nowrap">
            {copy.platformHeading}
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
            {copy.operatorTabLabel}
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
            {copy.crewTabLabel}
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
          {active.cards.map((card, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={idx}
                className="border border-border-subtle bg-forest-deep/80 p-5 rounded-[2px] space-y-2.5"
              >
                <Icon className="w-5 h-5 text-gold-metallic stroke-[1.5]" />
                <p className="text-[10px] uppercase tracking-[0.16em] text-gold-champagne/80">
                  {card.label}
                </p>
                <h4 className="font-serif text-xl text-ivory">{card.title}</h4>
                <p className="text-xs text-ivory-muted leading-relaxed">{card.detail}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border-subtle pt-5">
          {active.checklist.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-ivory-muted">
              <CheckCircle2 className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
