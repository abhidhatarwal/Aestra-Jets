import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Our Standards",
  description:
    "Safety first, absolute discretion, and human-reviewed credential standards built for private aviation crews and flight departments.",
};

export default async function AboutPage() {
  const c = await loadHomepageContent(false);
  const a = c.pages.about;

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1">
        {/* Clean atmospheric hero */}
        <section className="relative overflow-hidden border-b border-ivory/[0.07]">
          <Image
            src={a.heroImageUrl || "/images/jet-cabin.jpg"}
            alt="Private jet cabin interior"
            fill
            priority
            className="object-cover object-center opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/80 to-forest-deep/60" />

          <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-5">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light tracking-[-0.02em] leading-[1.06] max-w-3xl">
              {a.heading}
            </h1>
            <p className="text-base sm:text-lg text-ivory-muted font-light leading-relaxed max-w-2xl">
              {a.intro}
            </p>
            <p className="text-xs text-gold-champagne/90 tracking-[0.04em]">
              Structured around DGCA, EASA, FAA, and ICAO documentation standards.
            </p>
          </div>
        </section>

        {/* Principles — clean hairline grid */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-b border-ivory/[0.07] space-y-10">
          <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em]">
            {a.principlesHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {a.principles.map((item, idx) => (
              <div key={idx} className="border-t border-ivory/15 pt-5 space-y-2">
                <span className="text-xs text-gold-metallic tabular-nums">0{idx + 1}</span>
                <h3 className="text-lg font-medium text-ivory">{item.title}</h3>
                <p className="text-sm text-ivory-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Governance + Vision */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-10 border-b border-ivory/[0.07]">
            <div className="space-y-2 max-w-lg">
              <h2 className="text-xl sm:text-2xl font-light">{a.governanceHeading}</h2>
              <p className="text-sm text-ivory-muted leading-relaxed">{a.governanceDesc}</p>
            </div>
            <Link
              href="/services#safety"
              className="text-sm text-gold-champagne hover:text-ivory inline-flex items-center gap-1.5 shrink-0"
            >
              {a.governanceCtaLabel} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-6 max-w-3xl">
            <blockquote className="font-serif text-2xl sm:text-3xl lg:text-[34px] font-light text-ivory leading-snug">
              &ldquo;{c.vision.statement}&rdquo;
            </blockquote>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/contact" className="aestra-btn-primary">
                {a.ctaPrimary} <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="/api/brochure"
                target="_blank"
                rel="noopener noreferrer"
                data-track-label="About Get Brochure"
                className="aestra-btn-secondary"
              >
                <FileText className="w-4 h-4" /> {a.ctaSecondary}
              </a>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
