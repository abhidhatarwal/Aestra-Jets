import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, FileDown } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Flight Departments",
  description:
    "On-demand verified pilots and cabin crew or dedicated multi-tail crew benches for private aircraft owners, charter operators, and flight departments.",
};

export default async function OperatorsInfoPage() {
  const c = await loadHomepageContent(false);
  const o = c.pages.operators;
  const operatorBenefits = c.benefits.columns[0]?.items || [];

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-5 sm:px-8 py-16 sm:py-24 space-y-16 sm:space-y-20">
        <div className="space-y-4 max-w-2xl">
          <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em] leading-[1.06]">
            {o.heading}
          </h1>
          <p className="text-base text-ivory-muted font-light leading-relaxed">{o.intro}</p>
          <div className="pt-3 flex flex-wrap items-center gap-3">
            <Link href="/register?role=operator" className="aestra-btn-primary">
              {o.primaryCta} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/aircraft" className="aestra-btn-secondary">
              {o.secondaryCta}
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1 text-sm text-ivory-muted hover:text-gold-champagne transition-colors px-2 py-2"
            >
              Enquire <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href="/api/brochure"
              target="_blank"
              rel="noopener noreferrer"
              data-track-label="Operators Get Brochure"
              className="inline-flex items-center gap-1.5 text-sm text-ivory-muted hover:text-gold-champagne transition-colors px-2 py-2"
            >
              <FileDown className="w-3.5 h-3.5" /> Get Brochure
            </a>
          </div>
        </div>

        <section className="border-t border-ivory/10 pt-12 sm:pt-14 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-ivory/10">
          {o.models.map((model, idx) => (
            <div
              key={idx}
              className={`flex flex-col justify-between gap-8 ${
                idx === 0 ? "pb-10 md:pb-0 md:pr-12" : "pt-10 md:pt-0 md:pl-12"
              }`}
            >
              <div className="space-y-4">
                <p className="text-xs font-medium text-gold-metallic">{model.eyebrow}</p>
                <h2 className="font-serif text-3xl font-light text-ivory">{model.title}</h2>
                <p className="text-sm text-ivory-muted leading-relaxed">{model.summary}</p>
                <ul className="space-y-2.5 pt-2 text-sm text-ivory-muted">
                  {model.points.map((pt, pi) => (
                    <li key={pi} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Link
                  href={model.ctaHref || "/contact"}
                  className={idx === 1 ? "aestra-btn-primary" : "aestra-btn-secondary"}
                >
                  {model.ctaLabel}
                </Link>
              </div>
            </div>
          ))}
        </section>

        <section className="border-t border-ivory/10 pt-12 space-y-5">
          <h2 className="text-xl sm:text-2xl font-light">{o.advantagesHeading}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm text-ivory-muted">
            {operatorBenefits.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-antique shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
