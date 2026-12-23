import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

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
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12 sm:space-y-16">
          {/* 1. HERO */}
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
              <Link href="/aircraft" className="aestra-btn-secondary">
                Explore Aircraft Hub
              </Link>
            </div>
          </div>

          {/* 2. ENGAGEMENT MODELS */}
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

          {/* 3. OPERATIONAL ADVANTAGES */}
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
