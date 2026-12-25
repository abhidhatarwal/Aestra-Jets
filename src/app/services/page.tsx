import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileDown } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { RevealBlock, SpotlightCard } from "@/components/motion/motion-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

// Items already explained in Process & Safety sections below — avoid repeating them twice.
const PROCESS_OVERLAP_SLUGS = new Set([
  "crew-verification",
  "crew-scheduling",
  "secure-booking",
  "payment-management",
]);

export default async function ServicesPage() {
  const c = await loadHomepageContent(false);
  const hw = c.pages.howItWorks;
  const offerings = c.services.items.filter((svc) => !PROCESS_OVERLAP_SLUGS.has(svc.slug));

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-5 sm:px-8 py-14 sm:py-20 space-y-16 sm:space-y-20">
        {/* 1. Core Offerings */}
        <section className="space-y-10">
          <div className="space-y-3 max-w-2xl">
            <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
              {c.services.heading}
            </h1>
            <p className="text-base text-ivory-muted font-light leading-relaxed">
              Verified crew solutions, structured delivery, and human-reviewed compliance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {offerings.map((svc, idx) => (
              <RevealBlock key={svc.slug} delay={Math.min(idx * 0.05, 0.25)}>
                <SpotlightCard className="h-full rounded-[6px] border border-ivory/[0.08] bg-[#0a1810] p-5 sm:p-6 hover:border-gold-antique/35 transition-colors">
                  <div id={svc.slug} className="space-y-2 scroll-mt-24">
                    <span className="text-xs text-gold-metallic tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h2 className="text-lg font-medium text-ivory">{svc.title}</h2>
                    <p className="text-sm text-ivory-muted leading-relaxed">{svc.desc}</p>
                  </div>
                </SpotlightCard>
              </RevealBlock>
            ))}
          </div>
        </section>

        {/* 2. Delivery Process (6 Stages) */}
        <section id="process" className="border-t border-ivory/10 pt-14 space-y-8 scroll-mt-20">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em]">
              {c.workflow.heading}
            </h2>
            <p className="text-sm text-ivory-muted leading-relaxed">
              Six steps from crew request to completed mission.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
            {c.workflow.steps.map((step, i) => (
              <RevealBlock key={step.num || i} delay={Math.min(i * 0.05, 0.25)} className="space-y-1.5">
                <span className="text-xs font-medium text-gold-metallic tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-base sm:text-lg font-medium text-ivory">{step.title}</h3>
                <p className="text-sm text-ivory-muted leading-relaxed">{step.desc}</p>
              </RevealBlock>
            ))}
          </div>
        </section>

        {/* 3. Safety & Verification */}
        <section id="safety" className="border-t border-ivory/10 pt-14 space-y-8 scroll-mt-20">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em]">
              {hw.safetyHeading}
            </h2>
            <p className="text-sm text-ivory-muted leading-relaxed">{hw.safetyIntro}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {hw.safetySteps.map((p, idx) => (
              <RevealBlock
                key={idx}
                delay={Math.min(idx * 0.06, 0.24)}
                className="border-t border-gold-antique/40 pt-4 space-y-1.5"
              >
                <span className="text-xs text-gold-metallic tabular-nums">{p.step}</span>
                <h3 className="text-base font-medium text-ivory">{p.title}</h3>
                <p className="text-xs sm:text-sm text-ivory-muted leading-relaxed">{p.desc}</p>
              </RevealBlock>
            ))}
          </div>
        </section>

        {/* Actions */}
        <div className="border-t border-ivory/10 pt-10 flex flex-wrap items-center gap-3 sm:gap-4">
          <Link href="/register" className="aestra-btn-primary">
            {c.pages.servicesMeta.ctaLabel} <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/aircraft" className="aestra-btn-secondary">
            Aircraft Hub
          </Link>
          <Link href="/contact" className="aestra-btn-ghost">
            Enquire <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <a
            href="/api/brochure"
            target="_blank"
            rel="noopener noreferrer"
            data-track-label="Services Get Brochure"
            className="inline-flex items-center gap-1.5 text-sm text-ivory-muted hover:text-gold-champagne transition-colors px-2 py-2"
          >
            <FileDown className="w-3.5 h-3.5" /> Get Brochure
          </a>
        </div>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
