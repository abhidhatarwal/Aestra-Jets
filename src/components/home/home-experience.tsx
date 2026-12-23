"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  FileText,
  Plane,
  Compass,
  Building2,
  Briefcase,
  HeartPulse,
  Award,
  ClipboardList,
  Search,
  ShieldCheck,
  CalendarCheck2,
  CreditCard,
  PlaneTakeoff,
} from "lucide-react";
import type { HomepageContent } from "@/lib/cms/homepage-schema";
import { Eyebrow } from "@/components/ui/brand-primitives";

const SERVE_ICONS = [Plane, Compass, Building2, Briefcase, HeartPulse, Award];
const WORKFLOW_ICONS = [
  ClipboardList,
  Search,
  ShieldCheck,
  CalendarCheck2,
  CreditCard,
  PlaneTakeoff,
];

const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, delay, ease: EASE_LUXURY },
  }),
};

export function HomeExperience({ content: c }: { content: HomepageContent }) {
  const [activeStep, setActiveStep] = useState(0);
  const steps = c.workflow.steps || [];
  const currentStep = steps[activeStep] || steps[0];
  const ActiveStepIcon = WORKFLOW_ICONS[activeStep % WORKFLOW_ICONS.length];

  return (
    <main className="flex-1 bg-forest-deep">
      {/* 1. HERO — FULL-BLEED CINEMA (NO BOX) */}
      <section className="relative min-h-[calc(100svh-5rem)] flex flex-col justify-end overflow-hidden">
        <div className="absolute inset-0 animate-hero-zoom">
          <Image
            src={c.hero.imageUrl || "/images/hero-jet.jpg"}
            alt="Ultra-long-range business jet on tarmac at twilight"
            fill
            priority
            className="object-cover object-right opacity-85"
          />
        </div>

        {/* Seamless atmospheric vignette gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/35 to-forest-deep/55" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/92 via-forest-deep/45 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full pt-28 pb-12 sm:pb-16 lg:pb-20">
          <div className="max-w-3xl">
            <motion.div
              initial="hidden"
              animate="visible"
              custom={0.05}
              variants={fadeUp}
              className="flex flex-wrap items-center gap-3 mb-5"
            >
              <span className="h-px w-8 bg-gold-antique" />
              <Eyebrow>{c.hero.eyebrow}</Eyebrow>
            </motion.div>

            <motion.h1
              initial="hidden"
              animate="visible"
              custom={0.14}
              variants={fadeUp}
              className="font-serif text-[44px] sm:text-6xl lg:text-[78px] font-light leading-[1.02] text-ivory tracking-[-0.02em]"
            >
              {c.hero.headline}
            </motion.h1>

            <motion.p
              initial="hidden"
              animate="visible"
              custom={0.26}
              variants={fadeUp}
              className="mt-5 sm:mt-6 text-sm sm:text-base lg:text-lg text-ivory/80 font-light leading-relaxed max-w-xl"
            >
              {c.hero.subtitle}
            </motion.p>

            <motion.div
              initial="hidden"
              animate="visible"
              custom={0.36}
              variants={fadeUp}
              className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4"
            >
              <Link href="/register?role=operator" className="aestra-btn-primary sm:whitespace-nowrap">
                {c.hero.primaryCta}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link href="/register?role=professional" className="aestra-btn-secondary sm:whitespace-nowrap backdrop-blur-[4px] bg-forest-deep/30">
                {c.hero.secondaryCta}
              </Link>
            </motion.div>
          </div>

          {/* Minimal Bottom Scroll Bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="mt-14 sm:mt-20 pt-5 border-t border-ivory/10 flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.22em] text-ivory-muted"
          >
            <span className="truncate">{c.hero.supportingTagline}</span>
            <a
              href="#mission-flow"
              className="inline-flex items-center gap-1.5 text-gold-champagne hover:text-ivory transition-colors shrink-0"
            >
              Scroll
              <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 2. HOW IT WORKS — INTERACTIVE TIMELINE RAIL */}
      <section id="mission-flow" className="relative py-14 sm:py-24 lg:py-32 bg-forest-deep overflow-hidden scroll-mt-16">
        {/* Subtle ambient emerald glow */}
        <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-[900px] h-[360px] bg-emerald-muted/20 rounded-full blur-[120px]" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-16"
          >
            <div>
              <Eyebrow>{c.workflow.eyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl lg:text-[54px] text-ivory font-light mt-3 leading-[1.06]">
                {c.workflow.heading}
              </h2>
            </div>
            <Link
              href="/how-it-works"
              className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gold-champagne hover:text-ivory transition-colors shrink-0"
            >
              {c.workflow.ctaLabel}
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </motion.div>

          {/* Interactive Hairline Track */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-b border-ivory/10">
            {steps.map((step, i) => {
              const Icon = WORKFLOW_ICONS[i % WORKFLOW_ICONS.length];
              const isActive = i === activeStep;
              return (
                <button
                  key={i}
                  type="button"
                  onMouseEnter={() => setActiveStep(i)}
                  onFocus={() => setActiveStep(i)}
                  onClick={() => setActiveStep(i)}
                  className="relative py-5 sm:py-6 px-2 sm:px-3 text-left group transition-colors focus:outline-none"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-[10px] font-semibold tracking-[0.2em] tabular-nums transition-colors ${
                        isActive ? "text-gold-champagne" : "text-ivory-subtle group-hover:text-ivory-muted"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Icon
                      className={`w-3.5 h-3.5 transition-colors ${
                        isActive ? "text-gold-metallic" : "text-ivory-subtle/70 group-hover:text-ivory-muted"
                      }`}
                    />
                  </div>
                  <p
                    className={`font-serif text-lg sm:text-xl leading-snug transition-colors ${
                      isActive ? "text-ivory" : "text-ivory-muted/75 group-hover:text-ivory"
                    }`}
                  >
                    {step.title}
                  </p>
                  {isActive && (
                    <motion.span
                      layoutId="active-workflow-rail"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-gradient-to-r from-gold-antique via-gold-champagne to-gold-antique"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Animated Active Stage Spotlight */}
          {currentStep && (
            <div className="pt-8 sm:pt-10 min-h-[104px] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_LUXURY }}
                  className="flex items-start gap-4 max-w-2xl"
                >
                  <div className="h-11 w-11 rounded-full border border-gold-antique/40 bg-gold-antique/10 flex items-center justify-center shrink-0">
                    <ActiveStepIcon className="w-5 h-5 text-gold-champagne stroke-[1.5]" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-gold-metallic mb-1">
                      Stage {String(activeStep + 1).padStart(2, "0")} of {String(steps.length).padStart(2, "0")}
                    </p>
                    <p className="text-sm sm:text-base text-ivory/85 font-light leading-relaxed">
                      {currentStep.desc}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              <Link
                href="/how-it-works"
                className="aestra-btn-secondary shrink-0 self-start sm:self-center"
              >
                Full Lifecycle
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 3. SAFETY & VERIFICATION — SEAMLESS EDITORIAL SPLIT */}
      <section className="relative bg-forest-rich overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px] lg:min-h-[560px]">
          <div className="relative lg:col-span-7 min-h-[260px] sm:min-h-[380px] lg:min-h-full">
            <Image
              src={c.trustSplit.imageUrl || "/images/cockpit-crew.jpg"}
              alt="Private business jet cockpit crew at night"
              fill
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-rich via-transparent to-forest-rich/20 lg:bg-gradient-to-r lg:from-transparent lg:via-forest-rich/20 lg:to-forest-rich" />
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            className="lg:col-span-5 flex flex-col justify-center px-5 sm:px-10 lg:pl-6 lg:pr-16 py-12 sm:py-16 lg:py-20"
          >
            <Eyebrow>{c.trustSplit.eyebrow}</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-ivory font-light mt-3 leading-[1.1]">
              {c.trustSplit.heading}
            </h2>
            <p className="text-sm sm:text-base text-ivory-muted font-light leading-relaxed mt-5 max-w-md">
              {c.trustSplit.body}
            </p>
            <div className="mt-8">
              <Link
                href="/how-it-works#safety"
                className="group inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-gold-champagne hover:text-ivory transition-colors"
              >
                <span className="border-b border-gold-antique/60 pb-1 group-hover:border-ivory transition-colors">
                  {c.trustSplit.ctaLabel}
                </span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. WHO WE SERVE — BORDERLESS MAGAZINE INDEX (NO BOXES) */}
      <section className="py-14 sm:py-24 lg:py-32 bg-forest-deep">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="mb-12 sm:mb-16 max-w-2xl"
          >
            <Eyebrow>{c.whoWeServe.eyebrow}</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3 leading-[1.08] lg:whitespace-nowrap">
              {c.whoWeServe.heading}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 lg:gap-x-14">
            {c.whoWeServe.items.map((cat, idx) => {
              const Icon = SERVE_ICONS[idx % SERVE_ICONS.length];
              return (
                <motion.div
                  key={idx}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  custom={idx * 0.05}
                  variants={fadeUp}
                >
                  <Link
                    href="/operators"
                    className="group flex items-center justify-between gap-4 py-6 sm:py-7 border-t border-ivory/12 hover:border-gold-antique/60 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Icon className="w-5 h-5 text-gold-metallic/85 stroke-[1.4] shrink-0 transition-transform duration-300 group-hover:scale-110" />
                      <h3 className="font-serif text-xl sm:text-2xl font-light text-ivory group-hover:text-gold-champagne group-hover:translate-x-1 transition-all duration-300">
                        {cat.title}
                      </h3>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-ivory-subtle opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-gold-champagne transition-all duration-300 shrink-0" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
          <div className="border-t border-ivory/12" />
        </div>
      </section>

      {/* 5. FLEET CLASSES — TALL CINEMATIC GALLERY STRIP */}
      <section className="py-14 sm:py-24 lg:py-28 bg-forest-rich">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10 sm:mb-14"
          >
            <div>
              <Eyebrow>{c.pages.homeAircraftStrip.eyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3 leading-[1.08]">
                {c.pages.homeAircraftStrip.heading}
              </h2>
            </div>
            <Link
              href="/aircraft"
              className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gold-champagne hover:text-ivory transition-colors shrink-0"
            >
              {c.pages.homeAircraftStrip.ctaLabel}
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {c.pages.homeAircraftStrip.items.map((ac, idx) => (
              <motion.div
                key={ac.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                custom={idx * 0.07}
                variants={fadeUp}
              >
                <Link
                  href={`/aircraft?class=${ac.id}#crew-explorer`}
                  className="group relative block h-[240px] sm:h-[340px] lg:h-[400px] overflow-hidden rounded-[2px] bg-forest-deep"
                >
                  <Image
                    src={ac.imageUrl || "/images/hero-jet.jpg"}
                    alt={ac.title}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/20 to-transparent opacity-90 group-hover:opacity-95 transition-opacity" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic tabular-nums">
                      0{idx + 1}
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl font-light text-ivory group-hover:text-gold-champagne transition-colors">
                      {ac.title}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-ivory-muted opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      Explore Class <ArrowRight className="w-3 h-3 text-gold-champagne" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FOR PILOTS & CABIN CREW — ASYMMETRIC ATMOSPHERIC SPLIT */}
      <section id="crew" className="relative py-14 sm:py-24 lg:py-32 bg-forest-deep overflow-hidden scroll-mt-20">
        <div className="pointer-events-none absolute -right-40 top-1/2 -translate-y-1/2 w-[560px] h-[560px] bg-gold-antique/[0.06] rounded-full blur-[120px]" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="lg:col-span-7 space-y-5"
          >
            <Eyebrow>{c.pages.homeCrewSection.eyebrow}</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-ivory leading-[1.08] xl:whitespace-nowrap">
              {c.pages.homeCrewSection.heading}
            </h2>
            <p className="text-sm sm:text-base text-ivory-muted font-light leading-relaxed max-w-xl">
              {c.pages.homeCrewSection.body}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[11px] uppercase tracking-[0.18em] text-gold-metallic">
              {c.pages.homeCrewSection.roles.map((role, idx) => (
                <span key={role} className="inline-flex items-center gap-5">
                  {role}
                  {idx < c.pages.homeCrewSection.roles.length - 1 && (
                    <span className="h-1 w-1 rounded-full bg-gold-antique/50" />
                  )}
                </span>
              ))}
            </div>
            <div className="pt-4">
              <Link href="/register?role=professional" className="aestra-btn-primary">
                {c.pages.homeCrewSection.ctaLabel}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            custom={0.12}
            variants={fadeUp}
            className="lg:col-span-5 bg-forest-rich/60 backdrop-blur-md border-t border-gold-antique/50 p-7 sm:p-10"
          >
            <h3 className="font-serif text-2xl sm:text-3xl font-light text-ivory mb-6">
              {c.pages.homeCrewSection.boxHeading}
            </h3>
            <ul className="divide-y divide-ivory/10 text-sm text-ivory-muted">
              {(c.benefits.columns[1]?.items || []).map((item, idx) => (
                <li key={item} className="py-3.5 flex items-center justify-between gap-4">
                  <span>{item}</span>
                  <span className="text-[10px] text-gold-metallic/80 tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* 7. CLOSING CALL-TO-ACTION — FULL-BLEED FINALE */}
      <section className="relative py-16 sm:py-28 lg:py-36 overflow-hidden bg-forest-rich">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(196,154,69,0.12)_0%,rgba(16,35,23,0)_62%)]" />
        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            className="space-y-6"
          >
            <Eyebrow>{c.finalCta.eyebrow}</Eyebrow>
            <h2 className="font-serif text-4xl sm:text-6xl lg:text-[66px] text-ivory font-light leading-[1.04] tracking-[-0.02em]">
              {c.finalCta.heading}
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-ivory-muted font-light leading-relaxed max-w-xl mx-auto">
              {c.finalCta.subtitle}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link href="/contact" className="aestra-btn-primary w-full sm:w-auto whitespace-nowrap">
                {c.finalCta.primaryCta || "Get in Touch"}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <a
                href="/api/brochure"
                target="_blank"
                rel="noopener noreferrer"
                className="aestra-btn-secondary w-full sm:w-auto whitespace-nowrap"
              >
                <FileText className="w-4 h-4 shrink-0" />
                {c.finalCta.secondaryCta || "Get Brochure"}
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
