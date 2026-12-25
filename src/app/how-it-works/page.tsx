import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { RevealBlock } from "@/components/motion/motion-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export default async function HowItWorksPage() {
  const c = await loadHomepageContent(false);
  const hw = c.pages.howItWorks;

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-5 sm:px-8 py-14 sm:py-20 space-y-16 sm:space-y-20">
        {/* 1. Six clear stages */}
        <section id="how-it-works" className="space-y-10 scroll-mt-20">
          <div className="space-y-3 max-w-xl">
            <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
              {c.workflow.heading}
            </h1>
            <p className="text-base text-ivory-muted font-light leading-relaxed">
              Six steps from crew request to completed mission.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 border-t border-ivory/10 pt-8">
            {c.workflow.steps.map((step, i) => (
              <RevealBlock key={step.num || i} delay={Math.min(i * 0.05, 0.25)} className="space-y-2">
                <span className="text-xs font-medium text-gold-metallic tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="text-lg font-medium text-ivory">{step.title}</h2>
                <p className="text-sm text-ivory-muted leading-relaxed">{step.desc}</p>
              </RevealBlock>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link href="/register?role=operator" className="aestra-btn-primary">
              {hw.primaryCta} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/register?role=professional" className="aestra-btn-secondary">
              {hw.secondaryCta}
            </Link>
            <Link href="/aircraft" className="aestra-btn-ghost">
              Aircraft Hub <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* 2. Verification & Safety */}
        <section id="safety" className="border-t border-ivory/10 pt-14 space-y-8 scroll-mt-20">
          <div className="space-y-2.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em]">
              {hw.safetyHeading}
            </h2>
            <p className="text-sm text-ivory-muted leading-relaxed">{hw.safetyIntro}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {hw.safetySteps.map((p, idx) => (
              <RevealBlock key={idx} delay={Math.min(idx * 0.06, 0.24)} className="border-t border-gold-antique/40 pt-4 space-y-1.5">
                <span className="text-xs text-gold-metallic tabular-nums">{p.step}</span>
                <h3 className="text-base font-medium text-ivory">{p.title}</h3>
                <p className="text-xs sm:text-sm text-ivory-muted leading-relaxed">{p.desc}</p>
              </RevealBlock>
            ))}
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
