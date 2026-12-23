import Image from "next/image";
import Link from "next/link";
import {
  Plane,
  Compass,
  Building2,
  Briefcase,
  HeartPulse,
  Award,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { AircraftCrewExplorer } from "@/components/operators/aircraft-crew-explorer";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

const SERVE_ICONS = [Plane, Compass, Building2, Briefcase, HeartPulse, Award];

const AIRCRAFT_SHOWCASE = [
  {
    title: "Light Jets",
    examples: "Phenom 300E · Citation CJ4",
    crew: "2 Pilots · Optional Cabin Crew",
    image: "/images/aircraft-light.jpg",
    alt: "Light business jet on private tarmac at dusk",
  },
  {
    title: "Midsize & Super-Midsize",
    examples: "Challenger 350 · Praetor 600",
    crew: "2 Pilots · 1 Cabin Crew",
    image: "/images/aircraft-midsize.jpg",
    alt: "Super-midsize business jet inside dark luxury hangar",
  },
  {
    title: "Heavy Jets",
    examples: "Challenger 650 · Falcon 2000LXS",
    crew: "2–3 Pilots · 1–2 Cabin Crew",
    image: "/images/aircraft-heavy.jpg",
    alt: "Heavy business jet on private airport apron at blue hour",
  },
  {
    title: "Ultra-Long Range",
    examples: "G650ER · Global 7500 · Falcon 8X",
    crew: "3+ Pilots · 2–3 Cabin Crew",
    image: "/images/hero-jet.jpg",
    alt: "Ultra-long-range business jet on tarmac at twilight",
  },
];

const ENGAGEMENT_MODELS = [
  {
    eyebrow: "Flexible · Trip-by-Trip",
    title: "On-Demand Crew",
    summary:
      "Source verified flight deck and cabin crew strictly when a mission calls for coverage — without expanding permanent headcount.",
    points: [
      "Single sectors, ferry flights & positioning legs",
      "Aircraft deliveries & seasonal demand spikes",
      "Short-notice illness or AOG crew recovery",
      "Pay only per confirmed assignment",
    ],
    ctaLabel: "Submit a Requirement",
    ctaHref: "/register?role=operator",
    accent: false,
  },
  {
    eyebrow: "Recurring · Multi-Tail",
    title: "Dedicated Crew Bench",
    summary:
      "Build a standing roster of pre-screened, type-rated professionals tailored to your managed tails, jurisdictions, and SOPs.",
    points: [
      "Saved shortlists across aircraft types & bases",
      "Multi-user flight department & team permissions",
      "Continuous credential expiry tracking",
      "Custom commercial & enterprise agreements",
    ],
    ctaLabel: "Discuss Enterprise Setup",
    ctaHref: "/contact",
    accent: true,
  },
];

export default async function OperatorsInfoPage() {
  const c = await loadHomepageContent(false);
  const operatorBenefits = c.benefits.columns[0]?.items || [];

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14 sm:space-y-20">
          {/* HERO */}
          <div>
            <Eyebrow>For Aviation Operators</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
              Your Crew Bench, Without the Overhead.
            </h1>
            <GoldDivider className="my-5 sm:my-7" />
            <p className="text-sm sm:text-base text-ivory-muted leading-relaxed max-w-3xl">
              Source qualified pilots, senior cabin crew, and aviation specialists through a
              structured, verified marketplace with transparent match scoring, booking conflict
              protection, and gateway-ready invoicing.
            </p>
            <div className="mt-6 sm:mt-8 flex flex-wrap gap-3 sm:gap-4">
              <Link href="/register?role=operator" className="aestra-btn-primary">
                Register Organisation
              </Link>
              <Link href="/how-it-works" className="aestra-btn-secondary">
                See How It Works
              </Link>
            </div>
          </div>

          {/* 4-CARD AIRCRAFT CATEGORIES PHOTO STRIP */}
          <section className="space-y-6 sm:space-y-8">
            <div>
              <Eyebrow>Aircraft Coverage</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-2">
                Aircraft Categories We Staff For
              </h2>
              <GoldDivider className="mt-4 sm:mt-5" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {AIRCRAFT_SHOWCASE.map((ac) => (
                <a
                  key={ac.title}
                  href="#crew-explorer"
                  className="group relative overflow-hidden rounded-[2px] border border-border-subtle hover:border-gold-antique/60 transition-all bg-forest-rich flex flex-col"
                >
                  <div className="relative h-44 sm:h-48 overflow-hidden">
                    <Image
                      src={ac.image}
                      alt={ac.alt}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/25 to-transparent" />
                  </div>
                  <div className="p-4 sm:p-5 space-y-1.5 flex-1 flex flex-col justify-between bg-gradient-to-b from-emerald-dark/80 to-forest-deep">
                    <div>
                      <h3 className="font-serif text-xl text-ivory group-hover:text-gold-champagne transition-colors">
                        {ac.title}
                      </h3>
                      <p className="text-[11px] text-ivory-muted mt-0.5">{ac.examples}</p>
                    </div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-gold-metallic pt-2 border-t border-border-subtle/70">
                      {ac.crew}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* INTERACTIVE AIRCRAFT & CREW COMPLEMENT EXPLORER */}
          <AircraftCrewExplorer />

          {/* ON-DEMAND VS ENTERPRISE CREW BENCH */}
          <section className="space-y-6 sm:space-y-8">
            <div>
              <Eyebrow>Engagement Models</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-2">
                Two Ways to Deploy Verified Crew
              </h2>
              <GoldDivider className="mt-4 sm:mt-5" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
              {ENGAGEMENT_MODELS.map((model) => (
                <div
                  key={model.title}
                  className={
                    model.accent
                      ? "luxury-frame bg-gradient-to-br from-emerald-dark via-forest-rich to-forest-deep p-6 sm:p-9 flex flex-col justify-between gap-6"
                      : "aestra-card p-6 sm:p-9 flex flex-col justify-between gap-6"
                  }
                >
                  <div className="space-y-4">
                    <Eyebrow>{model.eyebrow}</Eyebrow>
                    <h3 className="font-serif text-2xl sm:text-3xl text-ivory">{model.title}</h3>
                    <p className="text-sm text-ivory-muted leading-relaxed">{model.summary}</p>
                    <ul className="space-y-2.5 pt-2 text-sm text-ivory-muted">
                      {model.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <Link
                      href={model.ctaHref}
                      className={model.accent ? "aestra-btn-primary" : "aestra-btn-secondary"}
                    >
                      {model.ctaLabel}
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* WHO WE SERVE */}
          <section className="space-y-6 sm:space-y-8">
            <div>
              <Eyebrow>Who We Serve</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-2">
                {c.whoWeServe.heading}
              </h2>
              <GoldDivider className="mt-4 sm:mt-5" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {c.whoWeServe.items.map((s, idx) => {
                const Icon = SERVE_ICONS[idx % SERVE_ICONS.length];
                return (
                  <div
                    key={s.title}
                    className="aestra-card p-5 sm:p-6 flex flex-col h-full hover:border-gold-antique/50 transition-colors"
                  >
                    <Icon className="w-5 h-5 text-gold-metallic mb-3 sm:mb-4 stroke-[1.5] shrink-0" />
                    <h3 className="font-serif text-xl text-ivory mb-1.5 sm:mb-2">{s.title}</h3>
                    <p className="text-xs text-ivory-muted leading-relaxed">{s.desc}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* OPERATIONAL ADVANTAGES */}
          <div className="luxury-frame bg-emerald-dark p-6 sm:p-10">
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory mb-4 sm:mb-6">
              Operational Advantages
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-sm text-ivory-muted">
              {operatorBenefits.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="text-gold-antique shrink-0">◆</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
