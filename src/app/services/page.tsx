import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { RevealBlock } from "@/components/motion/motion-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

// Items already covered by Process and Safety below.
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
        {/* 1. Core Offerings (clean hairline index, no heavy boxes) */}
        <section className="space-y-10">
          <div className="space-y-2.5 max-w-xl">
            <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
              {c.services.heading}
            </h1>
            <p className="text-sm sm:text-base text-ivory-muted font-light">
              Crew supply, mission delivery, and human verification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8 border-t border-ivory/10 pt-8">
            {offerings.map((svc, idx) => (
              <RevealBlock key={svc.slug} delay={Math.min(idx * 0.04, 0.2)}>
                <div id={svc.slug} className="space-y-1.5 scroll-mt-24">
                  <span className="text-[11px] text-gold-metallic tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-base font-medium text-ivory">{svc.title}</h2>
                  <p className="text-xs sm:text-sm text-ivory-muted leading-relaxed">{svc.desc}</p>
                </div>
              </RevealBlock>
            ))}
          </div>
        </section>

        {/* 2. Delivery Process (titles only, ultra clean) */}
        <section id="process" className="border-t border-ivory/10 pt-12 space-y-8 scroll-mt-20">
          <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em]">
            {c.workflow.heading}
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-5">
            {c.workflow.steps.map((step, i) => (
              <RevealBlock
                key={step.num || i}
                delay={Math.min(i * 0.04, 0.2)}
                className="flex items-baseline gap-3 border-b border-ivory/[0.07] pb-3.5"
              >
                <span className="text-xs text-gold-metallic tabular-nums shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-sm sm:text-base font-medium text-ivory leading-snug">
                  {step.title}
                </h3>
              </RevealBlock>
            ))}
          </div>
        </section>

        {/* 3. Safety & Verification (compact 4-step strip) */}
        <section id="safety" className="border-t border-ivory/10 pt-12 space-y-6 scroll-mt-20">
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
                delay={Math.min(idx * 0.05, 0.2)}
                className="border-t border-gold-antique/35 pt-3.5 space-y-1"
              >
                <span className="text-[11px] text-gold-metallic tabular-nums">{p.step}</span>
                <h3 className="text-sm sm:text-base font-medium text-ivory">{p.title}</h3>
                <p className="text-xs text-ivory-muted leading-relaxed">{p.desc}</p>
              </RevealBlock>
            ))}
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
