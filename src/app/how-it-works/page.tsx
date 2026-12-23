import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { PlatformPreview } from "@/components/how-it-works/platform-preview";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export default async function HowItWorksPage() {
  const c = await loadHomepageContent(false);
  const hw = c.pages.howItWorks;

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-5 sm:px-8 py-14 sm:py-20 space-y-16 sm:space-y-20">
        {/* 6 Steps — clean hairline list */}
        <section id="how-it-works" className="space-y-10 scroll-mt-20">
          <div className="space-y-3 max-w-2xl">
            <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
              {c.workflow.heading}
            </h1>
            <p className="text-base text-ivory-muted font-light leading-relaxed">
              From posting a requirement to settling a completed mission — six clear stages.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 border-t border-ivory/10 pt-8">
            {c.workflow.steps.map((step, i) => (
              <div key={step.num || i} className="space-y-2">
                <span className="text-xs font-medium text-gold-metallic tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="text-lg font-medium text-ivory">{step.title}</h2>
                <p className="text-sm text-ivory-muted leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/register?role=operator" className="aestra-btn-primary">
              {hw.primaryCta} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/register?role=professional" className="aestra-btn-secondary">
              {hw.secondaryCta}
            </Link>
          </div>
        </section>

        {/* Interactive Platform Preview */}
        <section className="border-t border-ivory/10 pt-14">
          <PlatformPreview copy={hw} />
        </section>

        {/* Safety & Verification */}
        <section id="safety" className="border-t border-ivory/10 pt-14 space-y-8 scroll-mt-20">
          <div className="space-y-3 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em]">
              {hw.safetyHeading}
            </h2>
            <p className="text-sm text-ivory-muted leading-relaxed">{hw.safetyIntro}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {hw.safetySteps.map((p, idx) => (
              <div key={idx} className="border-t border-gold-antique/40 pt-4 space-y-1.5">
                <span className="text-xs text-gold-metallic tabular-nums">{p.step}</span>
                <h3 className="text-base font-medium text-ivory">{p.title}</h3>
                <p className="text-xs sm:text-sm text-ivory-muted leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
