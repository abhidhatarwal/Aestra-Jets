"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import type { HomepageContent } from "@/lib/cms/homepage-schema";

const EASE = [0.22, 1, 0.36, 1] as const;

const reveal = {
  hidden: { opacity: 0, y: 16 },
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

export function HomeExperience({ content: c }: { content: HomepageContent }) {
  return (
    <main className="flex-1 bg-forest-deep text-ivory">
      {/* 1. CENTERED EDITORIAL HERO */}
      <section className="relative min-h-[calc(100svh-4.5rem)] flex items-center justify-center overflow-hidden bg-forest-deep">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 54% at 50% 40%, rgba(23, 52, 35, 0.62) 0%, rgba(7, 20, 13, 0) 70%), radial-gradient(ellipse 46% 36% at 50% 92%, rgba(196, 154, 69, 0.1) 0%, rgba(7, 20, 13, 0) 65%), linear-gradient(180deg, #07140D 0%, #0A1911 55%, #07140D 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(242,238,227,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(242,238,227,0.45) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
            maskImage: "radial-gradient(ellipse 65% 60% at 50% 46%, black 15%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 65% 60% at 50% 46%, black 15%, transparent 100%)",
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 w-full py-20 sm:py-28 text-center">
          <motion.h1
            initial="hidden"
            animate="visible"
            custom={0.05}
            variants={reveal}
            className="font-serif text-[42px] sm:text-6xl lg:text-[78px] font-light leading-[1.03] tracking-[-0.025em]"
          >
            {c.hero.headline}
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="visible"
            custom={0.14}
            variants={reveal}
            className="mt-6 text-base sm:text-lg text-ivory/75 font-light leading-relaxed max-w-xl mx-auto"
          >
            {c.hero.subtitle}
          </motion.p>

          <motion.div
            initial="hidden"
            animate="visible"
            custom={0.22}
            variants={reveal}
            className="mt-10 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Link href="/register?role=operator" className="aestra-btn-primary">
              {c.hero.primaryCta}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register?role=professional"
              className="aestra-btn-secondary bg-forest-deep/30 backdrop-blur-sm"
            >
              {c.hero.secondaryCta}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 2. HOW IT WORKS — 3 CALM LINES */}
      <section className="bg-[#0a1810] border-y border-ivory/[0.06]">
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

      {/* 4. CENTERED CLOSING CTA */}
      <section className="bg-[#0a1810] border-t border-ivory/[0.06]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-20 sm:py-28 text-center space-y-6">
          <h2 className="font-serif text-3xl sm:text-5xl font-light leading-[1.06] tracking-[-0.02em]">
            {c.finalCta.heading}
          </h2>
          <p className="text-sm sm:text-base text-ivory-muted font-light leading-relaxed max-w-lg mx-auto">
            {c.finalCta.subtitle}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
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
