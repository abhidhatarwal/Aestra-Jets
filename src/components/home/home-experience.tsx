"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronDown, Check, Minus } from "lucide-react";
import type { HomepageContent } from "@/lib/cms/homepage-schema";

const EASE = [0.22, 1, 0.36, 1] as const;

const reveal = {
  hidden: { opacity: 0, y: 16 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: EASE },
  }),
};

const QUICK_STEPS = [
  {
    num: "01",
    title: "Post a mission",
    desc: "Aircraft type, dates, and required ratings.",
  },
  {
    num: "02",
    title: "Match verified crew",
    desc: "Human-reviewed licences and medicals only.",
  },
  {
    num: "03",
    title: "Book & settle",
    desc: "Conflict-free scheduling and secure invoicing.",
  },
];

const PROBLEM_SOLUTION_PAIRS = [
  {
    problemTitle: "High fixed staffing costs",
    problemDesc: "Full-time crew payroll continues during idle seasons.",
    solutionTitle: "Crew strictly on demand",
    solutionDesc: "Engage verified professionals only when a mission requires cover.",
  },
  {
    problemTitle: "Slow, informal sourcing",
    problemDesc: "Phone chains, referrals, and static PDF CVs delay readiness.",
    solutionTitle: "Structured crew discovery",
    solutionDesc: "Filter by type rating, hours, region, and live availability.",
  },
  {
    problemTitle: "Last-minute crew shortages",
    problemDesc: "Illness, AOG recovery, or peak spikes leave tails unstaffed.",
    solutionTitle: "Faster qualified replacement",
    solutionDesc: "Shortlist and invite available crew in minutes.",
  },
  {
    problemTitle: "Unstructured compliance checks",
    problemDesc: "Scattered emails lack expiry alerts and audit history.",
    solutionTitle: "Human-reviewed verification",
    solutionDesc: "Private documents, expiry tracking, and clear audit trails.",
  },
];

// Ultra-fine monochrome film grain encoded inline (zero network request, crisp on Retina)
const GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

export function HomeExperience({ content: c }: { content: HomepageContent }) {
  return (
    <main className="flex-1 bg-forest-deep text-ivory">
      {/* 1. TEXTURED EMERALD & GOLD GRADIENT HERO */}
      <section className="relative min-h-[calc(100svh-4.5rem)] flex flex-col justify-between overflow-hidden bg-[#06110B]">
        {/* Base multi-layered luxury gradient mesh */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: [
              // Rich emerald crown lighting
              "radial-gradient(ellipse 75% 55% at 50% 0%, rgba(28, 62, 42, 0.85) 0%, rgba(11, 27, 18, 0.25) 55%, rgba(6, 17, 11, 0) 80%)",
              // Warm brushed antique-gold aura rising from right-center
              "radial-gradient(ellipse 48% 42% at 78% 48%, rgba(196, 154, 69, 0.14) 0%, rgba(196, 154, 69, 0.04) 42%, transparent 72%)",
              // Subtle secondary gold warmth lower-left for depth balance
              "radial-gradient(ellipse 52% 40% at 18% 82%, rgba(196, 154, 69, 0.10) 0%, rgba(16, 35, 23, 0.35) 50%, transparent 78%)",
              // Deep obsidian-emerald structural wash
              "linear-gradient(155deg, #091B12 0%, #06120C 48%, #0A1D13 100%)",
            ].join(", "),
          }}
        />

        {/* Delicate concentric arc texture (subtle flight-chart / horology motif) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <svg
            viewBox="0 0 1200 720"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full opacity-[0.14]"
          >
            <defs>
              <linearGradient id="aestra-arc" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C49A45" stopOpacity="0" />
                <stop offset="50%" stopColor="#D5AE5B" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#C49A45" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="aestra-ring-mask" cx="50%" cy="46%" r="52%">
                <stop offset="0%" stopColor="white" stopOpacity="0.85" />
                <stop offset="70%" stopColor="white" stopOpacity="0.25" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <mask id="hero-arc-mask">
                <rect width="1200" height="720" fill="url(#aestra-ring-mask)" />
              </mask>
            </defs>
            <g mask="url(#hero-arc-mask)" fill="none" stroke="url(#aestra-arc)">
              <circle cx="600" cy="400" r="240" strokeWidth="0.6" />
              <circle cx="600" cy="400" r="370" strokeWidth="0.55" strokeDasharray="3 6" />
              <circle cx="600" cy="400" r="500" strokeWidth="0.5" />
              <line x1="600" y1="0" x2="600" y2="720" strokeWidth="0.45" strokeOpacity="0.5" />
              <line x1="0" y1="400" x2="1200" y2="400" strokeWidth="0.45" strokeOpacity="0.4" />
            </g>
          </svg>
        </div>

        {/* Fine diagonal brushed sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(125deg, rgba(242,238,227,0.6) 0px, rgba(242,238,227,0.6) 1px, transparent 1px, transparent 18px)",
            maskImage: "radial-gradient(ellipse 75% 65% at 50% 45%, black 10%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 65% at 50% 45%, black 10%, transparent 100%)",
          }}
        />

        {/* Tactile film grain overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-soft-light"
          style={{
            backgroundImage: GRAIN_DATA_URI,
            backgroundRepeat: "repeat",
            backgroundSize: "180px 180px",
          }}
        />

        {/* Subtle bottom blend into next section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0a1810] to-transparent"
        />

        {/* Soft tapered gold accent rule at the very top horizon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-antique/35 to-transparent"
        />

        {/* Top breathing spacer */}
        <div className="h-12 sm:h-16 lg:h-20 shrink-0" />

        {/* Centered Editorial Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 w-full py-12 sm:py-16 text-center">
          <motion.p
            initial="hidden"
            animate="visible"
            custom={0.04}
            variants={reveal}
            className="text-xs font-medium text-gold-champagne/90 tracking-[0.18em] uppercase mb-6 inline-flex items-center justify-center gap-3"
          >
            <span className="h-px w-6 bg-gold-antique/70" />
            {c.hero.eyebrow}
            <span className="h-px w-6 bg-gold-antique/70" />
          </motion.p>

          <motion.h1
            initial="hidden"
            animate="visible"
            custom={0.12}
            variants={reveal}
            className="font-serif text-[42px] sm:text-6xl lg:text-[78px] font-light leading-[1.03] tracking-[-0.025em] text-ivory"
          >
            {c.hero.headline}
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="visible"
            custom={0.22}
            variants={reveal}
            className="mt-6 text-base sm:text-lg text-ivory/75 font-light leading-relaxed max-w-xl mx-auto"
          >
            {c.hero.subtitle}
          </motion.p>

          <motion.div
            initial="hidden"
            animate="visible"
            custom={0.32}
            variants={reveal}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <Link href="/register?role=operator" className="aestra-btn-primary w-full sm:w-auto sm:whitespace-nowrap">
              {c.hero.primaryCta}
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
            <Link
              href="/register?role=professional"
              className="aestra-btn-secondary w-full sm:w-auto bg-forest-deep/35 backdrop-blur-sm border-ivory/25 hover:border-gold-antique/60 sm:whitespace-nowrap"
            >
              {c.hero.secondaryCta}
            </Link>
          </motion.div>
        </div>

        {/* Anchored hairline bottom bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.7 }}
          className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full pb-6 sm:pb-8"
        >
          <div className="pt-4 border-t border-ivory/10 flex items-center justify-between gap-4 text-[11px] tracking-[0.1em] text-ivory/60">
            <span className="truncate">{c.hero.supportingTagline}</span>
            <a
              href="#how"
              className="inline-flex items-center gap-1.5 text-ivory/75 hover:text-gold-champagne transition-colors shrink-0"
            >
              <span className="hidden sm:inline uppercase tracking-[0.18em] text-[10px]">
                Explore
              </span>
              <ChevronDown className="w-4 h-4 animate-bounce" />
            </a>
          </div>
        </motion.div>
      </section>

      {/* 2. HOW IT WORKS — 3 CALM LINES */}
      <section id="how" className="bg-[#0a1810] border-b border-ivory/[0.06] scroll-mt-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
            {QUICK_STEPS.map((st, idx) => (
              <motion.div
                key={st.num}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                custom={idx * 0.06}
                variants={reveal}
                className="space-y-2.5"
              >
                <span className="text-xs font-medium text-gold-metallic tabular-nums">
                  {st.num}
                </span>
                <h2 className="font-serif text-2xl sm:text-[26px] font-light text-ivory">
                  {st.title}
                </h2>
                <p className="text-sm text-ivory-muted leading-relaxed">{st.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 sm:mt-12 pt-6 border-t border-ivory/[0.07] flex justify-start">
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm text-gold-champagne hover:text-ivory transition-colors"
            >
              How verification &amp; booking work <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. BORDERLESS SPLIT — OPERATORS | PILOTS & CABIN CREW */}
      <section id="crew" className="bg-forest-deep scroll-mt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-ivory/10">
            {/* Operators */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={reveal}
              className="pb-12 lg:pb-0 lg:pr-14 flex flex-col justify-between gap-7"
            >
              <div className="space-y-3">
                <p className="text-xs font-medium text-gold-metallic">For Operators</p>
                <h3 className="font-serif text-3xl sm:text-4xl font-light leading-tight">
                  Crew when you need it.
                </h3>
                <p className="text-sm sm:text-base text-ivory-muted font-light leading-relaxed max-w-md">
                  Verified pilots and cabin crew on demand, without fixed roster overhead.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/register?role=operator" className="aestra-btn-primary">
                  Register Organisation
                </Link>
                <Link href="/operators" className="aestra-btn-ghost">
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>

            {/* Pilots & Cabin Crew */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              custom={0.08}
              variants={reveal}
              className="pt-12 lg:pt-0 lg:pl-14 flex flex-col justify-between gap-7"
            >
              <div className="space-y-3">
                <p className="text-xs font-medium text-gold-metallic">For Pilots &amp; Cabin Crew</p>
                <h3 className="font-serif text-3xl sm:text-4xl font-light leading-tight">
                  Fly on your own terms.
                </h3>
                <p className="text-sm sm:text-base text-ivory-muted font-light leading-relaxed max-w-md">
                  One private profile for your licences, ratings, and availability.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/register?role=professional" className="aestra-btn-primary">
                  {c.pages.homeCrewSection.ctaLabel}
                </Link>
                <Link href="/aircraft" className="aestra-btn-ghost">
                  Aircraft Hub <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. PROBLEM & SOLUTION */}
      <section id="problem-solution" className="bg-[#0a1810] border-t border-ivory/[0.06] scroll-mt-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-10 sm:space-y-12">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={reveal}
            className="max-w-xl space-y-2.5"
          >
            <p className="text-xs font-medium text-gold-metallic tracking-[0.14em] uppercase">
              Why Aestra Jets
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-light leading-[1.08] tracking-[-0.02em]">
              The Problem. And Our Solution.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            {/* Problem Card */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={reveal}
              className="rounded-[6px] border border-ivory/[0.08] bg-forest-deep/75 p-6 sm:p-8 flex flex-col gap-5"
            >
              <div className="flex items-center justify-between border-b border-ivory/[0.08] pb-3.5">
                <h3 className="font-serif text-2xl font-light text-ivory/90">The Problem</h3>
                <span className="text-[10px] uppercase tracking-[0.16em] text-ivory-subtle">
                  Legacy Staffing
                </span>
              </div>
              <ul className="space-y-4">
                {PROBLEM_SOLUTION_PAIRS.map((item) => (
                  <li key={item.problemTitle} className="flex items-start gap-3">
                    <span className="mt-1 h-5 w-5 rounded-full border border-ivory/15 bg-ivory/[0.04] flex items-center justify-center shrink-0">
                      <Minus className="w-3 h-3 text-ivory-subtle" />
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-ivory/90">{item.problemTitle}</p>
                      <p className="text-xs sm:text-[13px] text-ivory-muted leading-relaxed">
                        {item.problemDesc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Solution Card */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              custom={0.08}
              variants={reveal}
              className="rounded-[6px] border border-gold-antique/30 border-t-gold-antique/70 bg-[#0d1f15] p-6 sm:p-8 flex flex-col gap-5"
            >
              <div className="flex items-center justify-between border-b border-gold-antique/20 pb-3.5">
                <h3 className="font-serif text-2xl font-light text-ivory">Our Solution</h3>
                <span className="text-[10px] uppercase tracking-[0.16em] text-gold-champagne">
                  Aestra Jets
                </span>
              </div>
              <ul className="space-y-4">
                {PROBLEM_SOLUTION_PAIRS.map((item) => (
                  <li key={item.solutionTitle} className="flex items-start gap-3">
                    <span className="mt-1 h-5 w-5 rounded-full border border-gold-antique/50 bg-gold-antique/12 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-gold-champagne stroke-[2.2]" />
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-ivory">{item.solutionTitle}</p>
                      <p className="text-xs sm:text-[13px] text-ivory-muted leading-relaxed">
                        {item.solutionDesc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
}
