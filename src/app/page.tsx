import Image from "next/image";
import Link from "next/link";
import {
  Plane,
  Building2,
  Briefcase,
  HeartPulse,
  Award,
  ArrowRight,
  Compass,
  ClipboardList,
  Search,
  ShieldCheck,
  CalendarCheck2,
  CreditCard,
  PlaneTakeoff,
  FileText,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";
import { DEFAULT_FAQS } from "@/lib/cms/defaults";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { FaqPreview, type PreviewFaq } from "@/components/faq/faq-preview";

export const revalidate = 60;

const SERVE_ICONS = [Plane, Compass, Building2, Briefcase, HeartPulse, Award];
const AIRCRAFT_STRIP = [
  { id: "light", title: "Light Jets", image: "/images/aircraft-light.jpg", alt: "Light business jet on tarmac at dusk" },
  { id: "midsize", title: "Midsize Jets", image: "/images/aircraft-midsize.jpg", alt: "Super-midsize business jet inside luxury hangar" },
  { id: "heavy", title: "Heavy Jets", image: "/images/aircraft-heavy.jpg", alt: "Heavy business jet on private apron at blue hour" },
  { id: "ultra", title: "Ultra-Long Range", image: "/images/hero-jet.jpg", alt: "Ultra-long-range business jet at twilight" },
];
const CREW_ROLES = [
  "Pilots",
  "Cabin Crew",
  "Instructors",
  "Specialists",
];
const WORKFLOW_ICONS = [
  ClipboardList,
  Search,
  ShieldCheck,
  CalendarCheck2,
  CreditCard,
  PlaneTakeoff,
];

export default async function HomePage() {
  const c = await loadHomepageContent(false);
  let topFaqs: PreviewFaq[] = DEFAULT_FAQS.slice(0, 3);
  try {
    if (isSupabaseMode()) {
      const { data } = await getSupabaseAdmin()
        .from("faqs")
        .select("id, question, answer")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .limit(3);
      if (data && data.length > 0) topFaqs = data;
    }
  } catch {
    // Graceful fallback
  }

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />

      <main className="flex-1">
        {/* 1. HERO */}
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

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-12 lg:py-14 w-full">
            <div className="luxury-frame max-w-2xl lg:max-w-[760px] bg-forest-deep/60 backdrop-blur-[2px] p-6 sm:p-10 lg:p-12">
              <div className="mb-4 sm:mb-6">
                <Eyebrow>{c.hero.eyebrow}</Eyebrow>
                <p className="text-xs text-ivory-muted tracking-[0.12em] mt-1">
                  {c.hero.supportingTagline}
                </p>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[58px] font-light leading-[1.06] text-ivory tracking-[-0.01em]">
                {c.hero.headline}
              </h1>

              <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-lg text-ivory-muted font-light leading-relaxed max-w-2xl">
                {c.hero.subtitle}
              </p>

              <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap gap-3 sm:gap-3.5">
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

        {/* 2. HOW IT WORKS (6-STEP MISSION WORKFLOW) */}
        <section className="py-12 sm:py-16 lg:py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-12 lg:mb-14">
              <div>
                <Eyebrow>{c.workflow.eyebrow}</Eyebrow>
                <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-2.5 sm:mt-3">
                  {c.workflow.heading}
                </h2>
                <GoldDivider className="mt-4 sm:mt-6" />
              </div>
              <Link href="/how-it-works" className="aestra-btn-secondary shrink-0 self-start lg:self-auto">
                {c.workflow.ctaLabel}
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {c.workflow.steps.map((step, i) => {
                const Icon = WORKFLOW_ICONS[i % WORKFLOW_ICONS.length];
                return (
                  <Link
                    key={i}
                    href="/how-it-works"
                    className="relative min-h-[108px] sm:min-h-[132px] lg:min-h-[144px] bg-gradient-to-b from-emerald-dark to-forest-deep/90 border border-border-subtle border-t-gold-antique/55 px-3 sm:px-5 py-5 sm:py-7 rounded-[2px] flex flex-col items-center justify-center text-center gap-2.5 sm:gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-antique hover:from-emerald-muted/50 hover:to-emerald-dark group"
                  >
                    <Icon className="w-5 h-5 text-gold-metallic stroke-[1.6] transition-transform duration-200 group-hover:scale-110 shrink-0" />
                    <h3 className="font-serif text-[17px] sm:text-[19px] lg:text-[21px] font-semibold text-ivory leading-snug tracking-[0.01em] group-hover:text-gold-champagne transition-colors">
                      {step.title}
                    </h3>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. SAFETY & VERIFICATION VISUAL SPLIT */}
        <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-border-subtle">
          <div className="relative min-h-[220px] sm:min-h-[340px] lg:min-h-[480px]">
            <Image
              src={c.trustSplit.imageUrl || "/images/cockpit-crew.jpg"}
              alt="Private business jet cockpit crew at night"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-forest-deep/75 lg:to-forest-deep/90" />
          </div>
          <div className="bg-forest-deep p-6 sm:p-12 lg:p-16 flex flex-col justify-center">
            <Eyebrow>{c.trustSplit.eyebrow}</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-2.5 sm:mt-3 leading-tight">
              {c.trustSplit.heading}
            </h2>
            <GoldDivider className="my-4 sm:my-6" />
            <p className="text-sm text-ivory-muted leading-relaxed max-w-lg mb-6 sm:mb-8">
              {c.trustSplit.body}
            </p>
            <div>
              <Link href="/how-it-works#safety" className="aestra-btn-secondary">
                {c.trustSplit.ctaLabel}
              </Link>
            </div>
          </div>
        </section>

        {/* 4. WHO WE SERVE */}
        <section className="py-12 sm:py-16 lg:py-24 bg-forest-deep border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="mb-8 sm:mb-12 lg:mb-14">
              <Eyebrow>{c.whoWeServe.eyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-ivory font-light mt-2.5 sm:mt-3 lg:whitespace-nowrap">
                {c.whoWeServe.heading}
              </h2>
              <GoldDivider className="mt-4 sm:mt-6" />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {c.whoWeServe.items.map((cat, idx) => {
                const Icon = SERVE_ICONS[idx % SERVE_ICONS.length];
                return (
                  <Link
                    key={idx}
                    href="/operators"
                    className="min-h-[112px] sm:min-h-[136px] bg-gradient-to-b from-emerald-dark to-forest-deep/90 border border-border-subtle border-t-gold-antique/55 px-3 sm:px-6 py-5 sm:py-8 rounded-[2px] flex flex-col items-center justify-center text-center gap-2.5 sm:gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-antique hover:from-emerald-muted/50 hover:to-emerald-dark group"
                  >
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-gold-metallic stroke-[1.5] transition-transform duration-200 group-hover:scale-110 shrink-0" />
                    <h3 className="font-serif text-[16px] sm:text-[22px] font-semibold text-ivory leading-snug tracking-[0.01em] group-hover:text-gold-champagne transition-colors">
                      {cat.title}
                    </h3>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* AIRCRAFT CATEGORIES STRIP */}
        <section className="py-12 sm:py-16 lg:py-20 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-10">
              <div>
                <Eyebrow>Aircraft Coverage</Eyebrow>
                <h2 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-2">
                  Fleet Classes We Staff For
                </h2>
              </div>
              <Link href="/aircraft" className="aestra-btn-secondary shrink-0 self-start sm:self-auto">
                Explore Aircraft Hub
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {AIRCRAFT_STRIP.map((ac) => (
                <Link
                  key={ac.id}
                  href={`/aircraft?class=${ac.id}#crew-explorer`}
                  className="group relative h-32 sm:h-40 lg:h-44 overflow-hidden rounded-[2px] border border-border-subtle hover:border-gold-antique transition-colors"
                >
                  <Image
                    src={ac.image}
                    alt={ac.alt}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/95 via-forest-deep/35 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4">
                    <p className="font-serif text-base sm:text-xl font-semibold text-ivory group-hover:text-gold-champagne transition-colors">
                      {ac.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 5. FOR PILOTS & CABIN CREW */}
        <section id="crew" className="py-12 sm:py-16 lg:py-24 bg-forest-deep border-b border-border-subtle scroll-mt-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              <Eyebrow>For Pilots &amp; Cabin Crew</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl xl:text-[46px] font-light text-ivory leading-tight xl:whitespace-nowrap">
                Fly Further, On Your Own Terms.
              </h2>
              <GoldDivider className="my-4 sm:my-5" />
              <p className="text-sm sm:text-base text-ivory-muted leading-relaxed max-w-xl">
                Manage your licences, aircraft type ratings, medical certificates, and availability
                calendar inside a single discreet portal built for business aviation professionals.
                Sensitive documents and licence numbers are never exposed publicly.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {CREW_ROLES.map((role) => (
                  <span
                    key={role}
                    className="px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-ivory-muted border border-border-subtle bg-forest-deep/60 rounded-[2px]"
                  >
                    {role}
                  </span>
                ))}
              </div>
              <div className="pt-2 sm:pt-3 flex flex-wrap gap-3 sm:gap-4">
                <Link href="/register?role=professional" className="aestra-btn-primary">
                  Create Crew Profile
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 luxury-frame bg-emerald-dark p-6 sm:p-8 lg:p-10">
              <h3 className="font-serif text-2xl sm:text-3xl text-ivory mb-4 sm:mb-6">
                Built Around Your Career
              </h3>
              <ul className="flex flex-col space-y-2.5 sm:space-y-3.5 text-sm text-ivory-muted">
                {(c.benefits.columns[1]?.items || []).map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="text-gold-antique shrink-0">◆</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 6. FAQ PREVIEW (TOP 3) */}
        <FaqPreview faqs={topFaqs} />

        {/* 7. FINAL CTA — REDESIGNED EXECUTIVE BANNER */}
        <section className="py-12 sm:py-16 lg:py-24 bg-forest-deep">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="luxury-frame relative overflow-hidden bg-gradient-to-br from-emerald-dark via-forest-rich to-forest-deep p-6 sm:p-12 lg:p-16">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-antique/10 blur-3xl" />
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-10">
                <div className="max-w-2xl space-y-3.5 sm:space-y-4">
                  <Eyebrow>{c.finalCta.eyebrow}</Eyebrow>
                  <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light leading-[1.08]">
                    {c.finalCta.heading}
                  </h2>
                  <GoldDivider />
                  <p className="text-sm sm:text-base text-ivory-muted leading-relaxed max-w-xl">
                    {c.finalCta.subtitle}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 sm:gap-3.5 shrink-0">
                  <Link href="/contact" className="aestra-btn-primary whitespace-nowrap">
                    Get in Touch
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                  <a
                    href="/api/brochure"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aestra-btn-secondary whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    Get Brochure
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
