"use client";

import Image from "next/image";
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
  const fleet = c.pages.homeAircraftStrip.items || [];
  const serve = c.whoWeServe.items || [];

  return (
    <main className="flex-1 bg-forest-deep text-ivory">
      {/* 1. HERO — CLEAR IN 3 SECONDS */}
      <section className="relative min-h-[calc(100svh-4.5rem)] flex items-end overflow-hidden">
        <div className="absolute inset-0 animate-hero-zoom">
          <Image
            src={c.hero.imageUrl || "/images/hero-jet.jpg"}
            alt="Private business jet at twilight"
            fill
            priority
            className="object-cover object-right opacity-75"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/45 to-forest-deep/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/90 via-forest-deep/40 to-transparent" />

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full pt-28 pb-14 sm:pb-20">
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

      {/* 3. AIRCRAFT GALLERY */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-7 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em]">
            {c.pages.homeAircraftStrip.heading}
          </h2>
          <Link
            href="/aircraft"
            className="inline-flex items-center gap-1.5 text-sm text-ivory-muted hover:text-ivory transition-colors shrink-0"
          >
            All classes <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {fleet.map((ac, idx) => (
            <motion.div
              key={ac.id}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              custom={idx * 0.05}
              variants={reveal}
            >
              <Link
                href={`/aircraft?class=${ac.id}#crew-explorer`}
                className="group relative block h-52 sm:h-72 lg:h-80 overflow-hidden rounded-[6px] bg-[#0b1a12]"
              >
                <Image
                  src={ac.imageUrl || "/images/hero-jet.jpg"}
                  alt={ac.title}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-4 flex items-end justify-between gap-2">
                  <span className="text-sm sm:text-base font-medium text-ivory">
                    {ac.title}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-ivory/70 group-hover:text-gold-champagne transition-colors shrink-0" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. TWO CLEAR DOORS — OPERATORS vs CREW */}
      <section id="crew" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 scroll-mt-20">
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
