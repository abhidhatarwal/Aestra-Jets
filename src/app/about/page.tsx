import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Compass,
  Globe,
  CheckCircle2,
  MinusCircle,
  ArrowRight,
  FileText,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

const CORE_PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Safety First",
    desc: "Human-reviewed credentials, never automated rubber stamps.",
  },
  {
    icon: Lock,
    title: "Absolute Discretion",
    desc: "Built for private, VIP, and corporate flight departments.",
  },
  {
    icon: Compass,
    title: "Operational Precision",
    desc: "Structured matching without informal phone chains.",
  },
  {
    icon: Globe,
    title: "Global Standards",
    desc: "Designed around DGCA, EASA, FAA, and ICAO frameworks.",
  },
];

const GOVERNANCE_TIERS = [
  "Executive Leadership",
  "Operations",
  "Independent Compliance",
  "Aviation & Finance",
  "Advisory Board",
];

export default async function AboutPage() {
  const c = await loadHomepageContent(false);

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1">
        {/* 1. HERO */}
        <section className="border-b border-border-subtle py-10 sm:py-14 lg:py-16 bg-forest-rich">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Eyebrow>About Aestra Jets</Eyebrow>
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-ivory mt-2.5">
              The Infrastructure Behind Every Exceptional Flight
            </h1>
            <GoldDivider className="my-4 sm:my-6" />
            <p className="text-sm sm:text-base lg:text-lg text-ivory-muted font-light leading-relaxed max-w-3xl">
              Aestra Jets is a private aviation workforce platform connecting verified pilots, cabin
              crew, and qualified aviation specialists with private aircraft owners, charter
              operators, corporate flight departments, and aircraft management companies.
            </p>
          </div>
        </section>

        {/* 2. OUR STORY */}
        <section className="py-10 sm:py-14 lg:py-16 border-b border-border-subtle">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-6 sm:space-y-8">
            <div className="relative h-52 sm:h-72 lg:h-80 w-full border border-gold-antique/30 rounded-[2px] overflow-hidden">
              <Image
                src="/images/jet-cabin.jpg"
                alt="Private business jet interior"
                fill
                className="object-cover"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 text-sm text-ivory-muted leading-relaxed">
              <p>
                Business aviation has long relied on fragmented referrals, informal phone chains,
                and static PDF CVs to cover critical flight decks and cabins. Aestra Jets replaces
                that friction with structured discovery, clear qualification records, and reliable
                readiness — precisely when an aircraft needs to move.
              </p>
              <p>
                From single sectors and seasonal operations to ferry flights, positioning legs,
                aircraft deliveries, and short-notice crew recovery — operators gain the agility
                of a full crew bench, while professionals access flexible missions aligned with
                their ratings and schedule.
              </p>
            </div>
            <div className="luxury-frame bg-emerald-dark p-5 sm:p-7">
              <p className="font-serif italic text-gold-metallic text-lg sm:text-2xl text-center">
                &ldquo;We do not sell flights. We supply the people who make them possible.&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* 3. CORE PRINCIPLES */}
        <section className="py-10 sm:py-14 lg:py-16 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-6 sm:space-y-8">
            <div>
              <Eyebrow>Core Principles</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-2">
                The Standard We Operate By
              </h2>
              <GoldDivider className="mt-4 sm:mt-5" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {CORE_PRINCIPLES.map((item) => (
                <div key={item.title} className="aestra-card p-4 sm:p-5 space-y-2">
                  <item.icon className="w-5 h-5 text-gold-metallic stroke-[1.5]" />
                  <h3 className="font-serif text-lg sm:text-xl font-medium text-ivory">
                    {item.title}
                  </h3>
                  <p className="text-xs text-ivory-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. GOVERNANCE & REGULATORY CLARITY */}
        <section className="py-10 sm:py-14 lg:py-16 border-b border-border-subtle">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-6 sm:space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <Eyebrow>Governance &amp; Regulatory Clarity</Eyebrow>
                <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-2">
                  Our Role in Aviation Governance
                </h2>
                <GoldDivider className="mt-4 sm:mt-5" />
              </div>
              <Link
                href="/how-it-works"
                className="text-xs uppercase tracking-[0.16em] text-gold-champagne hover:underline inline-flex items-center gap-1.5 shrink-0"
              >
                Explore How It Works &amp; Verification
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Leadership Structure Line */}
            <div className="aestra-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <p className="text-xs text-ivory-muted leading-relaxed">
                Structured accountability across dedicated executive functions, supported by an
                independent safety compliance line and advisory oversight.
              </p>
              <div className="flex flex-wrap gap-1.5 shrink-0">
                {GOVERNANCE_TIERS.map((tier) => (
                  <span
                    key={tier}
                    className="px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-gold-champagne border border-gold-antique/35 bg-gold-antique/10 rounded-[2px] whitespace-nowrap"
                  >
                    {tier}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="aestra-card p-5 sm:p-7 space-y-3.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-champagne font-semibold">
                  What Aestra Jets Provides
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-ivory-muted">
                  {[
                    "Structured workforce marketplace & booking workflows",
                    "Configurable DGCA, EASA, FAA & ICAO compliance fields",
                    "Authorised human document review & expiry monitoring",
                    "Private encrypted storage with masked public listings",
                    "Complete audit logs across verifications & assignments",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="aestra-card p-5 sm:p-7 space-y-3.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-ivory-subtle font-semibold">
                  What Remains With Operators &amp; Authorities
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-ivory-muted">
                  {[
                    "We do not operate aircraft or hold an Air Operator Certificate",
                    "We do not sell charter flights or act as a broker of flights",
                    "We do not issue licences, type ratings, or medical certificates",
                    "Direct authority checks are only stated where integrated",
                    "Final operational eligibility rests with authorised operator personnel",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <MinusCircle className="w-4 h-4 text-ivory-subtle shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. VISION + CLOSING CTAs */}
        <section className="py-12 sm:py-16 lg:py-20 bg-forest-rich">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-6">
            <div>
              <Eyebrow>{c.vision.eyebrow}</Eyebrow>
              <GoldDivider align="center" className="my-5" />
              <blockquote className="font-serif text-2xl sm:text-4xl font-light text-ivory leading-relaxed">
                &ldquo;{c.vision.statement}&rdquo;
              </blockquote>
              <p className="font-serif italic text-gold-metallic text-base sm:text-lg mt-6">
                {c.vision.attribution}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <Link href="/contact" className="aestra-btn-primary">
                Get in Touch
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <a
                href="/api/brochure"
                target="_blank"
                rel="noopener noreferrer"
                className="aestra-btn-secondary"
              >
                <FileText className="w-4 h-4 shrink-0" />
                Get Brochure
              </a>
              <Link href="/how-it-works" className="aestra-btn-secondary">
                How It Works
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
