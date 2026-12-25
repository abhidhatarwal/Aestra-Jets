"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ClipboardList,
  ShieldCheck,
  CalendarCheck2,
  Check,
  Lock,
  Clock,
  FileCheck2,
} from "lucide-react";
import type { SitePagesContent } from "@/lib/cms/homepage-schema";
import { SpotlightCard } from "@/components/motion/motion-primitives";

const EASE = [0.22, 1, 0.36, 1] as const;
const AUTO_INTERVAL_MS = 4500;
const STEP_ICONS = [ClipboardList, ShieldCheck, CalendarCheck2];

export function ProcessStepper({
  copy,
}: {
  copy: SitePagesContent["homeProcess"];
}) {
  const steps = copy.steps || [];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reduceMotion || steps.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % steps.length);
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, reduceMotion, steps.length]);

  const safeIdx = active < steps.length ? active : 0;
  const current = steps[safeIdx];
  if (!current) return null;
  const ActiveIcon = STEP_ICONS[safeIdx % STEP_ICONS.length];

  return (
    <section
      id="how"
      className="relative bg-forest-deep border-b border-ivory/[0.06] overflow-hidden scroll-mt-16"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-[780px] h-[280px] bg-gold-antique/[0.045] rounded-full blur-[110px]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-8 sm:space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-gold-metallic tracking-[0.14em] uppercase">
              {copy.eyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-light leading-[1.08] tracking-[-0.02em] text-ivory">
              {(() => {
                const parts = (copy.heading || "").trim().split(/\s+/);
                if (parts.length <= 2) return copy.heading;
                return (
                  <>
                    {parts.slice(0, -2).join(" ")}{" "}
                    <span className="italic text-gold-champagne/95 font-light">
                      {parts.slice(-2).join(" ")}
                    </span>
                  </>
                );
              })()}
            </h2>
          </div>
          <Link
            href="/services#process"
            data-track-label="Full process & verification"
            className="inline-flex items-center gap-1.5 text-sm text-gold-champagne hover:text-ivory transition-colors shrink-0"
          >
            {copy.ctaLabel} <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Unified Merged Process Frame */}
        <SpotlightCard className="rounded-[8px] border border-ivory/[0.08] bg-[#0a1810]">
          {/* Mobile compact tab strip */}
          <div className="grid grid-cols-3 border-b border-ivory/[0.08] lg:hidden">
            {steps.map((st, idx) => {
              const isActive = idx === safeIdx;
              return (
                <button
                  key={st.num || idx}
                  type="button"
                  onClick={() => setActive(idx)}
                  className={`relative py-3.5 px-2 text-center transition-colors ${
                    isActive ? "text-ivory bg-[#0e2116]" : "text-ivory-muted"
                  }`}
                >
                  <span
                    className={`block text-[11px] font-medium tabular-nums ${
                      isActive ? "text-gold-champagne" : "text-ivory-subtle"
                    }`}
                  >
                    {st.num || String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="block text-[11px] mt-0.5 truncate">{st.title}</span>
                  {isActive && (
                    <motion.span
                      key={`mob-prog-${safeIdx}-${paused}`}
                      aria-hidden="true"
                      initial={{ scaleX: reduceMotion ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: reduceMotion || paused ? 0.25 : AUTO_INTERVAL_MS / 1000,
                        ease: "linear",
                      }}
                      className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gold-antique"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Desktop merged left step rail */}
            <div className="hidden lg:flex lg:col-span-5 flex-col divide-y divide-ivory/[0.07] border-r border-ivory/[0.08]">
              {steps.map((st, idx) => {
                const Icon = STEP_ICONS[idx % STEP_ICONS.length];
                const isActive = idx === safeIdx;
                return (
                  <button
                    key={st.num || idx}
                    type="button"
                    onClick={() => setActive(idx)}
                    onFocus={() => setActive(idx)}
                    className={`relative flex-1 text-left px-7 py-6 flex items-start gap-4 transition-colors focus:outline-none ${
                      isActive
                        ? "bg-[#0e2116]/90"
                        : "hover:bg-[#0d1d14]/70"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        key={`desk-prog-${safeIdx}-${paused}`}
                        aria-hidden="true"
                        initial={{ scaleY: reduceMotion ? 1 : 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{
                          duration: reduceMotion || paused ? 0.25 : AUTO_INTERVAL_MS / 1000,
                          ease: "linear",
                        }}
                        className="absolute left-0 inset-y-0 w-[2px] origin-top bg-gradient-to-b from-gold-antique via-gold-champagne to-gold-antique"
                      />
                    )}

                    <div
                      className={`mt-0.5 h-8 w-8 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? "border-gold-antique/50 bg-gold-antique/12 text-gold-champagne"
                          : "border-ivory/12 bg-ivory/[0.03] text-ivory-muted"
                      }`}
                    >
                      <Icon className="w-4 h-4 stroke-[1.6]" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={`font-serif text-xl font-light transition-colors ${
                            isActive ? "text-ivory" : "text-ivory/75"
                          }`}
                        >
                          {st.title}
                        </h3>
                        <span
                          className={`text-[11px] font-medium tabular-nums shrink-0 ${
                            isActive ? "text-gold-champagne" : "text-ivory-subtle"
                          }`}
                        >
                          {st.num || String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <p className="text-xs text-ivory-muted leading-relaxed">
                        {st.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right integrated live preview panel */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-[#0b1a12]/60 min-h-[280px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.num || safeIdx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="flex flex-col justify-between gap-7 h-full"
                >
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-[11px] font-medium text-gold-champagne tracking-[0.12em] uppercase">
                      <ActiveIcon className="w-3.5 h-3.5" />
                      <span>
                        Step {current.num || String(safeIdx + 1).padStart(2, "0")} · {current.statusLabel}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-light text-ivory leading-snug">
                      {current.title}
                    </h3>
                    <p className="text-sm text-ivory-muted leading-relaxed max-w-lg lg:hidden">
                      {current.desc}
                    </p>
                  </div>

                  <div className="divide-y divide-ivory/[0.07] border-y border-ivory/[0.07]">
                    {(current.details || []).map((row, rIdx) => (
                      <div
                        key={`${safeIdx}-${rIdx}`}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="h-5 w-5 rounded-full border border-gold-antique/45 bg-gold-antique/12 flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3 text-gold-champagne stroke-[2.2]" />
                          </span>
                          <span className="text-xs sm:text-sm font-medium text-ivory">
                            {row.label}
                          </span>
                        </div>
                        <span className="text-xs text-ivory-muted pl-8 sm:pl-0 sm:text-right">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-ivory-subtle">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-gold-metallic/80" /> Private records
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FileCheck2 className="w-3 h-3 text-gold-metallic/80" /> Audit logged
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-gold-metallic/80" /> Real-time status
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
