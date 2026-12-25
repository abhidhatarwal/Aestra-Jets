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

const EASE = [0.22, 1, 0.36, 1] as const;
const AUTO_INTERVAL_MS = 4500;

interface ProcessStep {
  num: string;
  title: string;
  desc: string;
  icon: typeof ClipboardList;
  statusLabel: string;
  details: Array<{ label: string; value: string; done?: boolean }>;
}

const STEPS: ProcessStep[] = [
  {
    num: "01",
    title: "Post a mission",
    desc: "Share aircraft type, dates, and required ratings in minutes.",
    icon: ClipboardList,
    statusLabel: "Requirement Brief",
    details: [
      { label: "Aircraft class", value: "Light · Midsize · Heavy · Ultra-Long", done: true },
      { label: "Crew position", value: "Captain · First Officer · Cabin Crew", done: true },
      { label: "Mission window", value: "Dates, base & reporting time locked", done: true },
    ],
  },
  {
    num: "02",
    title: "Match verified crew",
    desc: "Discover professionals whose credentials passed human review.",
    icon: ShieldCheck,
    statusLabel: "Verification Gates",
    details: [
      { label: "Licence & rating", value: "Reviewed by compliance staff", done: true },
      { label: "Medical & recurrent", value: "Validity checked & expiry-tracked", done: true },
      { label: "Schedule check", value: "Zero overlap with confirmed flights", done: true },
    ],
  },
  {
    num: "03",
    title: "Book & settle",
    desc: "Agree terms, protect schedules, and track invoicing end to end.",
    icon: CalendarCheck2,
    statusLabel: "Mission Lifecycle",
    details: [
      { label: "Commercial terms", value: "Confirmed inside one booking record", done: true },
      { label: "Calendar lock", value: "Assigned crew blocked automatically", done: true },
      { label: "Invoice & audit", value: "Clean trail from dispatch to payout", done: true },
    ],
  },
];

export function ProcessStepper() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % STEPS.length);
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, reduceMotion]);

  const current = STEPS[active];
  const ActiveIcon = current.icon;

  return (
    <section
      id="how"
      className="relative bg-[#0a1810] border-b border-ivory/[0.06] overflow-hidden scroll-mt-16"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Ambient emerald glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-[780px] h-[280px] bg-gold-antique/[0.05] rounded-full blur-[110px]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-10 sm:space-y-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-xl">
            <p className="text-xs font-medium text-gold-metallic tracking-[0.14em] uppercase">
              How It Works
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-light leading-[1.08] tracking-[-0.02em] text-ivory">
              Three steps to flight readiness.
            </h2>
          </div>
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-1.5 text-sm text-gold-champagne hover:text-ivory transition-colors shrink-0"
          >
            Full process &amp; verification <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Interactive Stepper Row */}
        <div className="relative">
          {/* Desktop connecting track */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-6 right-6 top-0 h-px bg-ivory/10"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {STEPS.map((st, idx) => {
              const Icon = st.icon;
              const isActive = idx === active;
              return (
                <button
                  key={st.num}
                  type="button"
                  onClick={() => setActive(idx)}
                  onFocus={() => setActive(idx)}
                  className={`relative text-left rounded-[6px] p-5 sm:p-6 border transition-colors focus:outline-none overflow-hidden ${
                    isActive
                      ? "bg-[#0e2116] border-gold-antique/45"
                      : "bg-forest-deep/55 border-ivory/[0.07] hover:border-ivory/20 hover:bg-[#0b1b12]"
                  }`}
                >
                  {/* Animated progress sweep on active step */}
                  {isActive && (
                    <motion.span
                      key={`progress-${active}-${paused}`}
                      aria-hidden="true"
                      initial={{ scaleX: reduceMotion ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: reduceMotion || paused ? 0.25 : AUTO_INTERVAL_MS / 1000,
                        ease: "linear",
                      }}
                      className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-gold-antique via-gold-champagne to-gold-antique"
                    />
                  )}

                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`h-9 w-9 rounded-[4px] border flex items-center justify-center transition-colors ${
                        isActive
                          ? "border-gold-antique/50 bg-gold-antique/12 text-gold-champagne"
                          : "border-ivory/12 bg-ivory/[0.03] text-ivory-muted"
                      }`}
                    >
                      <Icon className="w-4 h-4 stroke-[1.6]" />
                    </div>
                    <span
                      className={`text-xs font-medium tabular-nums transition-colors ${
                        isActive ? "text-gold-champagne" : "text-ivory-subtle"
                      }`}
                    >
                      {st.num}
                    </span>
                  </div>

                  <h3
                    className={`font-serif text-xl sm:text-2xl font-light transition-colors ${
                      isActive ? "text-ivory" : "text-ivory/75"
                    }`}
                  >
                    {st.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ivory-muted leading-relaxed mt-1.5">
                    {st.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Stage Detail Preview */}
        <div className="rounded-[6px] border border-ivory/[0.08] bg-forest-deep/80 p-5 sm:p-7 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.num}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
            >
              {/* Left summary */}
              <div className="lg:col-span-5 space-y-3">
                <div className="inline-flex items-center gap-2 text-[11px] font-medium text-gold-champagne tracking-[0.12em] uppercase">
                  <ActiveIcon className="w-3.5 h-3.5" />
                  <span>
                    Step {current.num} · {current.statusLabel}
                  </span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-light text-ivory leading-snug">
                  {current.title}
                </h3>
                <p className="text-sm text-ivory-muted leading-relaxed">{current.desc}</p>
                <div className="flex items-center gap-4 pt-1 text-[11px] text-ivory-subtle">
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
              </div>

              {/* Right animated checklist rows */}
              <div className="lg:col-span-7 divide-y divide-ivory/[0.07] border border-ivory/[0.07] rounded-[6px] bg-[#0b1a12]">
                {current.details.map((row, rIdx) => (
                  <motion.div
                    key={`${current.num}-${row.label}`}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.32,
                      delay: 0.08 + rIdx * 0.07,
                      ease: EASE,
                    }}
                    className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-5 w-5 rounded-full border border-gold-antique/45 bg-gold-antique/12 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-gold-champagne stroke-[2.2]" />
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-ivory truncate">
                        {row.label}
                      </span>
                    </div>
                    <span className="text-xs text-ivory-muted text-right shrink-0">
                      {row.value}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
