import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Clock,
  Globe,
  Plane,
  Building2,
  Briefcase,
  HeartPulse,
  Award,
  ArrowRight,
  Check,
  Users,
  Compass,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { AestraLogo, Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";
import { BENEFITS_COLUMNS } from "@/lib/cms/defaults";

export const dynamic = "force-dynamic";

const SERVE_ICONS = [Plane, Compass, Building2, Briefcase, Users, HeartPulse, Award];
const FEATURE_ICONS = [Clock, ShieldCheck, Globe];

export default async function HomePage() {
  const c = await loadHomepageContent(false);

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />

      <main className="flex-1">
        {/* SECTION 1: CINEMATIC HERO */}
        <section className="relative min-h-[calc(100svh-5rem)] flex items-center overflow-hidden border-b border-gold-antique/25">
          <Image
            src={c.hero.imageUrl || "/images/hero-jet.jpg"}
            alt="Ultra-long-range business jet on tarmac at twilight"
            fill
            priority
            className="object-cover object-right opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-deep/75 via-forest-deep/35 to-forest-deep" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/90 via-forest-deep/45 to-transparent" />

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12 lg:py-14 w-full">
            <div className="luxury-frame max-w-2xl lg:max-w-[760px] bg-forest-deep/60 backdrop-blur-[2px] p-7 sm:p-10 lg:p-12">
              <div className="flex items-center gap-4 mb-6">
                <AestraLogo size="md" />
                <div className="min-w-0">
                  <Eyebrow>{c.hero.eyebrow}</Eyebrow>
                  <p className="text-xs text-ivory-muted tracking-[0.12em] mt-1">
                    {c.hero.supportingTagline}
                  </p>
                </div>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[58px] font-light leading-[1.06] text-ivory tracking-[-0.01em]">
                {c.hero.headline}
              </h1>

              <p className="mt-5 text-sm sm:text-base lg:text-lg text-ivory-muted font-light leading-relaxed max-w-2xl">
                {c.hero.subtitle}
              </p>

              <p className="mt-5 font-serif italic text-gold-metallic text-base sm:text-lg lg:text-xl">
                &ldquo;{c.hero.quote}&rdquo;
              </p>

              <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap gap-3.5">
                <Link href="/register?role=operator" className="aestra-btn-primary sm:whitespace-nowrap">
                  {c.hero.primaryCta}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link href="/register?role=professional" className="aestra-btn-secondary sm:whitespace-nowrap">
                  {c.hero.secondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: INTRODUCTION */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-3xl">
              <Eyebrow>{c.intro.eyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                {c.intro.heading}
              </h2>
              <GoldDivider className="my-6" />
              <p className="text-base text-ivory-muted leading-relaxed">
                {c.intro.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14">
              {c.intro.features.map((item, idx) => {
                const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
                return (
                  <div key={idx} className="aestra-card p-8 hover:border-gold-antique/50 transition-colors">
                    <Icon className="w-6 h-6 text-gold-metallic mb-6 stroke-[1.5]" />
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gold-antique mb-2">
                      {item.label}
                    </p>
                    <h3 className="font-serif text-2xl text-ivory mb-3">{item.title}</h3>
                    <p className="text-sm text-ivory-muted leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: THE INDUSTRY CHALLENGE */}
        <section className="py-24 bg-forest-deep border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <Eyebrow>{c.challenges.eyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                {c.challenges.heading}
              </h2>
              <GoldDivider align="center" className="mt-6" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {c.challenges.items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-forest-surface border border-border-subtle p-7 rounded-[2px] hover:border-gold-antique/45 transition-colors"
                >
                  <span className="font-serif italic text-3xl text-gold-metallic tabular-nums">
                    {item.num}
                  </span>
                  <h3 className="font-serif text-2xl text-ivory mt-4 mb-2">{item.title}</h3>
                  <p className="text-sm text-ivory-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: OUR SOLUTION (6-STEP WORKFLOW) */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-16">
              <div>
                <Eyebrow>{c.workflow.eyebrow}</Eyebrow>
                <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                  {c.workflow.heading}
                </h2>
                <GoldDivider className="mt-6" />
              </div>
              <Link href="/how-it-works" className="aestra-btn-secondary shrink-0">
                {c.workflow.ctaLabel}
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              {c.workflow.steps.map((step, i) => (
                <div key={i} className="relative aestra-card p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-serif text-2xl text-gold-champagne">{step.num}.</span>
                      <span className="text-[10px] tracking-[0.16em] text-ivory-subtle tabular-nums">
                        0{i + 1}/0{c.workflow.steps.length}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl text-ivory mb-2 leading-snug">{step.title}</h3>
                    <p className="text-xs text-ivory-muted leading-relaxed">{step.desc}</p>
                  </div>
                  <div className="h-[1px] w-8 bg-gold-antique/40 mt-5" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* VISUAL EDITORIAL SPLIT */}
        <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-border-subtle">
          <div className="relative min-h-[380px] lg:min-h-[500px]">
            <Image
              src={c.trustSplit.imageUrl || "/images/cockpit-crew.jpg"}
              alt="Private business jet cockpit crew at night"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-forest-deep/75 lg:to-forest-deep/90" />
          </div>
          <div className="bg-forest-deep p-10 sm:p-16 flex flex-col justify-center">
            <Eyebrow>{c.trustSplit.eyebrow}</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-3 leading-tight">
              {c.trustSplit.heading}
            </h2>
            <GoldDivider className="my-6" />
            <p className="text-sm text-ivory-muted leading-relaxed max-w-lg mb-8">
              {c.trustSplit.body}
            </p>
            <div>
              <Link href="/about#safety" className="aestra-btn-secondary">
                {c.trustSplit.ctaLabel}
              </Link>
            </div>
          </div>
        </section>

        {/* SECTION 5: WHO WE SERVE */}
        <section className="py-24 bg-forest-deep border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              <Eyebrow>{c.whoWeServe.eyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                {c.whoWeServe.heading}
              </h2>
              <GoldDivider className="mt-6" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {c.whoWeServe.items.map((cat, idx) => {
                const Icon = SERVE_ICONS[idx % SERVE_ICONS.length];
                return (
                  <div
                    key={idx}
                    className="aestra-card p-6 hover:border-gold-antique/50 transition-colors"
                  >
                    <Icon className="w-5 h-5 text-gold-metallic mb-4 stroke-[1.5]" />
                    <h3 className="font-serif text-xl text-ivory mb-2">{cat.title}</h3>
                    <p className="text-xs text-ivory-muted leading-relaxed">{cat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FOR PILOTS & CABIN CREW (Integrated from Crew page) */}
        <section id="crew" className="py-24 bg-forest-surface border-b border-border-subtle scroll-mt-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <Eyebrow>For Pilots &amp; Cabin Crew</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl font-light text-ivory leading-tight">
                Fly Further, On Your Own Terms.
              </h2>
              <GoldDivider className="my-5" />
              <p className="text-base text-ivory-muted leading-relaxed max-w-xl">
                Manage your licences, aircraft type ratings, medical certificates, and availability
                calendar inside a single discreet portal built for business aviation professionals.
                Sensitive documents and licence numbers are never exposed publicly.
              </p>
              <div className="pt-3 flex flex-wrap gap-4">
                <Link href="/register?role=professional" className="aestra-btn-primary">
                  Create Crew Profile
                </Link>
                <Link href="/login" className="aestra-btn-secondary">
                  Crew Portal Sign In
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 luxury-frame bg-emerald-dark p-8 sm:p-10">
              <h3 className="font-serif text-2xl sm:text-3xl text-ivory mb-6">
                Built Around Your Career
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-ivory-muted">
                {BENEFITS_COLUMNS[1].items.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="text-gold-antique shrink-0">◆</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION 6: TEN SERVICES */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <Eyebrow>{c.services.eyebrow}</Eyebrow>
                <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                  {c.services.heading}
                </h2>
                <GoldDivider className="mt-6" />
              </div>
              <Link href="/services" className="text-xs uppercase tracking-[0.18em] text-gold-champagne hover:text-ivory inline-flex items-center gap-2">
                {c.services.ctaLabel} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {c.services.items.map((svc, idx) => (
                <Link
                  key={idx}
                  href={`/services#${svc.slug}`}
                  className="bg-forest-surface border border-border-subtle p-5 rounded-[2px] hover:border-gold-antique/55 transition-colors group"
                >
                  <span className="text-[10px] text-gold-antique tabular-nums tracking-[0.2em]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-serif text-xl text-ivory mt-2 mb-2 group-hover:text-gold-champagne transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-xs text-ivory-muted leading-relaxed">{svc.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 7: WHY AESTRA JETS */}
        <section className="py-24 bg-forest-deep border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <Eyebrow>{c.whyAestra.eyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                {c.whyAestra.heading}
              </h2>
              <GoldDivider className="my-6" />
              <div className="relative h-64 w-full border border-gold-antique/25 rounded-[2px] overflow-hidden">
                <Image
                  src={c.whyAestra.imageUrl || "/images/jet-cabin.jpg"}
                  alt="Luxury private business jet cabin interior"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {c.whyAestra.points.map((point, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3.5 border border-border-subtle bg-forest-surface px-5 py-4 rounded-[2px]"
                >
                  <Check className="w-4 h-4 text-gold-metallic shrink-0" />
                  <span className="text-sm text-ivory tracking-[0.02em]">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 8: BENEFITS */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <Eyebrow>{c.benefits.eyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                {c.benefits.heading}
              </h2>
              <GoldDivider align="center" className="mt-6" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {c.benefits.columns.map((col, idx) => (
                <div key={idx} className="luxury-frame bg-emerald-dark p-8">
                  <h3 className="font-serif text-2xl text-ivory mb-2">{col.heading}</h3>
                  <p className="font-serif italic text-gold-metallic text-base mb-6">
                    &ldquo;{col.tagline}&rdquo;
                  </p>
                  <ul className="space-y-3">
                    {col.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-ivory-muted">
                        <span className="text-gold-antique mt-1 text-[10px]">◆</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 9: HOW TO JOIN */}
        <section className="py-24 bg-forest-deep border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="aestra-card p-10 sm:p-12 flex flex-col justify-between">
              <div>
                <Eyebrow>{c.joinCta.operatorEyebrow}</Eyebrow>
                <h3 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-3">
                  {c.joinCta.operatorHeading}
                </h3>
                <p className="text-sm text-ivory-muted mt-4 leading-relaxed">
                  {c.joinCta.operatorDesc}
                </p>
              </div>
              <div className="mt-8">
                <Link href="/register?role=operator" className="aestra-btn-primary">
                  {c.joinCta.operatorCta}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="aestra-card p-10 sm:p-12 flex flex-col justify-between border-gold-antique/35">
              <div>
                <Eyebrow>{c.joinCta.crewEyebrow}</Eyebrow>
                <h3 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-3">
                  {c.joinCta.crewHeading}
                </h3>
                <p className="text-sm text-ivory-muted mt-4 leading-relaxed">
                  {c.joinCta.crewDesc}
                </p>
              </div>
              <div className="mt-8">
                <Link href="/register?role=professional" className="aestra-btn-secondary">
                  {c.joinCta.crewCta}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 10: VISION */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
            <Eyebrow>{c.vision.eyebrow}</Eyebrow>
            <GoldDivider align="center" className="my-7" />
            <blockquote className="font-serif text-2xl sm:text-4xl font-light text-ivory leading-relaxed">
              &ldquo;{c.vision.statement}&rdquo;
            </blockquote>
            <p className="font-serif italic text-gold-metallic text-lg mt-8">
              {c.vision.attribution}
            </p>
          </div>
        </section>

        {/* SECTION 11: FINAL CTA */}
        <section className="py-24 bg-forest-deep">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="luxury-frame bg-emerald-dark p-10 sm:p-16 text-center">
              <Eyebrow>{c.finalCta.eyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                {c.finalCta.heading}
              </h2>
              <p className="text-sm text-ivory-muted max-w-xl mx-auto mt-5 leading-relaxed">
                {c.finalCta.subtitle}
              </p>
              <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/register?role=operator" className="aestra-btn-primary">
                  {c.finalCta.primaryCta}
                </Link>
                <Link href="/register?role=professional" className="aestra-btn-secondary">
                  {c.finalCta.secondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
