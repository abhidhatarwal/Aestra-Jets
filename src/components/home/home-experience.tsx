"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronDown, FileText } from "lucide-react";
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

export function HomeExperience({ content: c }: { content: HomepageContent }) {
  return (
    <main className="flex-1 bg-forest-deep text-ivory">
      {/* 1. FLAGSHIP EDITORIAL HERO */}
      <section className="relative min-h-[calc(100svh-4.5rem)] flex flex-col justify-between overflow-hidden bg-forest-deep">
        {/* Full-bleed twilight business jet photograph */}
        <div className="absolute inset-0 animate-hero-zoom">
          <Image
            src={c.hero.imageUrl || "/images/hero-jet.jpg"}
            alt="Ultra-long-range business jet on private apron at dusk"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[70%_center] lg:object-[62%_60%]"
          />
        </div>

        {/* Precision color-matched scrims: crystal-clear jet right, effortless text contrast left */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, rgba(7,20,13,0.92) 0%, rgba(7,20,13,0.68) 38%, rgba(7,20,13,0.18) 68%, rgba(7,20,13,0.12) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,20,13,0.55) 0%, rgba(7,20,13,0) 24%, rgba(7,20,13,0) 64%, rgba(10,24,16,0.96) 100%)",
          }}
        />
        {/* Mobile readability tint so headline stays crisp above the jet */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-forest-deep/50 via-forest-deep/20 to-forest-deep/85 lg:hidden"
        />

        {/* Top breathing space */}
        <div className="h-12 sm:h-16 lg:h-20 shrink-0" />

        {/* Main Hero Editorial Block — poised cleanly in left negative space */}
        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full py-10 sm:py-14">
          <div className="max-w-xl lg:max-w-[600px]">
            <motion.p
              initial="hidden"
              animate="visible"
              custom={0.04}
              variants={reveal}
              className="text-xs font-medium text-gold-champagne/90 tracking-[0.14em] uppercase mb-5 flex items-center gap-3"
            >
              <span className="h-px w-7 bg-gold-antique/80 shrink-0" />
              {c.hero.eyebrow}
            </motion.p>

            <motion.h1
              initial="hidden"
              animate="visible"
              custom={0.12}
              variants={reveal}
              className="font-serif text-[40px] sm:text-[54px] lg:text-[66px] font-light leading-[1.03] tracking-[-0.022em] text-ivory drop-shadow-[0_2px_20px_rgba(0,0,0,0.35)]"
            >
              {c.hero.headline}
            </motion.h1>

            <motion.p
              initial="hidden"
              animate="visible"
              custom={0.22}
              variants={reveal}
              className="mt-5 sm:mt-6 text-[15px] sm:text-[17px] text-ivory/82 font-light leading-relaxed max-w-md"
            >
              {c.hero.subtitle}
            </motion.p>

            <motion.div
              initial="hidden"
              animate="visible"
              custom={0.32}
              variants={reveal}
              className="mt-8 sm:mt-9 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <Link href="/register?role=operator" className="aestra-btn-primary sm:whitespace-nowrap">
                {c.hero.primaryCta}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                href="/register?role=professional"
                className="aestra-btn-secondary bg-forest-deep/45 backdrop-blur-md border-ivory/25 hover:border-ivory/50 sm:whitespace-nowrap"
              >
                {c.hero.secondaryCta}
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Anchored hairline bottom bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.7 }}
          className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full pb-6 sm:pb-8"
        >
          <div className="pt-4 border-t border-ivory/15 flex items-center justify-between gap-4 text-[11px] tracking-[0.1em] text-ivory/65">
            <span className="truncate">{c.hero.supportingTagline}</span>
            <a
              href="#how"
              className="inline-flex items-center gap-1.5 text-ivory/80 hover:text-gold-champagne transition-colors shrink-0"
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
