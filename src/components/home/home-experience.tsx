"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import type { HomepageContent } from "@/lib/cms/homepage-schema";

const EASE = [0.22, 1, 0.36, 1] as const;

const reveal = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay, ease: EASE },
  }),
};

const QUICK_STEPS = [
  {
    num: "01",
    title: "Post a mission",
    desc: "Share aircraft type, dates, and required ratings.",
  },
  {
    num: "02",
    title: "Match verified crew",
    desc: "Every licence and medical is human-reviewed before approval.",
  },
  {
    num: "03",
    title: "Book & settle",
    desc: "Confirm terms, lock dates conflict-free, and pay securely.",
  },
];

export function HomeExperience({ content: c }: { content: HomepageContent }) {
  const serve = c.whoWeServe.items || [];

  return (
    <main className="flex-1 bg-forest-deep text-ivory">
      {/* 1. HERO — CLEAN BRAND-PALETTE CANVAS */}
      <section className="relative min-h-[calc(100svh-4.5rem)] flex items-end overflow-hidden bg-forest-deep border-b border-ivory/[0.06]">
        {/* Layered deep-emerald & restrained antique-gold ambient lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 72% 58% at 78% 18%, rgba(23, 52, 35, 0.72) 0%, rgba(7, 20, 13, 0) 68%), radial-gradient(ellipse 52% 42% at 18% 82%, rgba(196, 154, 69, 0.11) 0%, rgba(7, 20, 13, 0) 65%), linear-gradient(160deg, #07140D 0%, #0B1B12 52%, #06110B 100%)",
          }}
        />
        {/* Subtle fine architectural grid texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(242,238,227,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(242,238,227,0.45) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage: "radial-gradient(ellipse 80% 70% at 65% 35%, black 20%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 70% at 65% 35%, black 20%, transparent 100%)",
          }}
        />
        {/* Whisper-thin gold horizon line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/3 w-1/2 h-px bg-gradient-to-l from-gold-antique/30 via-gold-antique/10 to-transparent"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full pt-28 pb-16 sm:pb-24">
          <motion.h1
            initial="hidden"
            animate="visible"
            custom={0.05}
            variants={reveal}
            className="font-serif text-[42px] sm:text-6xl lg:text-[76px] font-light leading-[1.02] tracking-[-0.025em] max-w-3xl"
          >
            {c.hero.headline}
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="visible"
            custom={0.14}
            variants={reveal}
            className="mt-5 text-base sm:text-lg text-ivory/80 font-light leading-relaxed max-w-xl"
          >
            {c.hero.subtitle}
          </motion.p>

          <motion.div
            initial="hidden"
            animate="visible"
            custom={0.22}
            variants={reveal}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link href="/register?role=operator" className="aestra-btn-primary">
              {c.hero.primaryCta}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register?role=professional"
              className="aestra-btn-secondary bg-forest-deep/35 backdrop-blur-sm"
            >
              {c.hero.secondaryCta}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 2. HOW IT WORKS IN 3 LINES */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-14">
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={reveal}
            className="text-2xl sm:text-3xl lg:text-4xl font-light tracking-[-0.02em] max-w-xl"
          >
            Built so flight departments stop chasing spreadsheets and phone chains.
          </motion.h2>
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-1.5 text-sm text-gold-champagne hover:text-ivory transition-colors shrink-0"
          >
            See full process <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 border-t border-ivory/10 pt-8 sm:pt-10">
          {QUICK_STEPS.map((st, idx) => (
            <motion.div
              key={st.num}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              custom={idx * 0.06}
              variants={reveal}
              className="space-y-2"
            >
              <span className="text-xs font-medium text-gold-metallic tabular-nums">
                {st.num}
              </span>
              <h3 className="text-xl font-medium text-ivory">{st.title}</h3>
              <p className="text-sm text-ivory-muted leading-relaxed">{st.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. TWO CLEAR DOORS — OPERATORS vs CREW */}
      <section id="crew" className="max-w-6xl mx-auto px-5 sm:px-8 pt-2 sm:pt-4 pb-16 sm:pb-24 scroll-mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {/* Operators */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={reveal}
            className="bg-[#0c1a12] border border-ivory/[0.08] rounded-[6px] p-7 sm:p-10 flex flex-col justify-between gap-8"
          >
            <div className="space-y-3">
              <p className="text-xs font-medium text-gold-metallic">For Operators</p>
              <h3 className="font-serif text-3xl sm:text-4xl font-light leading-tight">
                Crew when you need it.
              </h3>
              <p className="text-sm text-ivory-muted leading-relaxed max-w-md">
                {serve.slice(0, 4).map((s) => s.title).join(" · ")} — one verified bench with no fixed overhead.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/register?role=operator" className="aestra-btn-primary">
                Register Organisation
              </Link>
              <Link href="/operators" className="aestra-btn-ghost">
                Learn more <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* Pilots & Cabin Crew */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            custom={0.08}
            variants={reveal}
            className="bg-[#0c1a12] border border-ivory/[0.08] rounded-[6px] p-7 sm:p-10 flex flex-col justify-between gap-8"
          >
            <div className="space-y-3">
              <p className="text-xs font-medium text-gold-metallic">For Pilots &amp; Cabin Crew</p>
              <h3 className="font-serif text-3xl sm:text-4xl font-light leading-tight">
                Fly on your own terms.
              </h3>
              <p className="text-sm text-ivory-muted leading-relaxed max-w-md">
                Keep licences and availability in one private profile. Documents are never shown publicly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/register?role=professional" className="aestra-btn-primary">
                {c.pages.homeCrewSection.ctaLabel}
              </Link>
              <Link href="/how-it-works#safety" className="aestra-btn-ghost">
                How verification works <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. QUIET CLOSING CTA */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20 sm:pb-28">
        <div className="border-t border-ivory/10 pt-14 sm:pt-20 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-serif text-3xl sm:text-5xl font-light leading-[1.06] tracking-[-0.02em]">
              {c.finalCta.heading}
            </h2>
            <p className="text-sm sm:text-base text-ivory-muted leading-relaxed">
              {c.finalCta.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/contact" className="aestra-btn-primary">
              {c.finalCta.primaryCta || "Get in Touch"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="/api/brochure"
              target="_blank"
              rel="noopener noreferrer"
              className="aestra-btn-secondary"
            >
              <FileText className="w-4 h-4" />
              {c.finalCta.secondaryCta || "Get Brochure"}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
