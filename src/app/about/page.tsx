import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Lock, Compass, Globe, ArrowRight, FileText } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

const PRINCIPLE_ICONS = [ShieldCheck, Lock, Compass, Globe];

export default async function AboutPage() {
  const c = await loadHomepageContent(false);
  const a = c.pages.about;

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1">
        {/* 1. HERO */}
        <section className="relative overflow-hidden border-b border-border-subtle py-14 sm:py-20 lg:py-24 bg-forest-rich">
          <Image
            src={a.heroImageUrl || "/images/jet-cabin.jpg"}
            alt="Private business jet interior"
            fill
            priority
            className="object-cover object-center opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/95 via-forest-deep/80 to-forest-deep/60" />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-deep/50 via-transparent to-forest-deep/90" />

          <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8">
            <Eyebrow>{a.eyebrow}</Eyebrow>
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-ivory mt-2.5">
              {a.heading}
            </h1>
            <GoldDivider className="my-4 sm:my-6" />
            <p className="text-sm sm:text-base lg:text-lg text-ivory-muted font-light leading-relaxed max-w-3xl">
              {a.intro}
            </p>
          </div>
        </section>

        {/* 2. OUR STORY */}
        <section className="py-10 sm:py-14 lg:py-16 border-b border-border-subtle">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 text-sm sm:text-[15px] text-ivory-muted leading-relaxed">
              <p>{a.storyParagraph1}</p>
              <p>{a.storyParagraph2}</p>
            </div>
          </div>
        </section>

        {/* 3. CORE PRINCIPLES */}
        <section className="py-10 sm:py-14 lg:py-16 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-6 sm:space-y-8">
            <div>
              <Eyebrow>{a.principlesEyebrow}</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-2">
                {a.principlesHeading}
              </h2>
              <GoldDivider className="mt-4 sm:mt-5" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {a.principles.map((item, idx) => {
                const Icon = PRINCIPLE_ICONS[idx % PRINCIPLE_ICONS.length];
                return (
                  <div key={idx} className="aestra-card p-4 sm:p-5 space-y-2">
                    <Icon className="w-5 h-5 text-gold-metallic stroke-[1.5]" />
                    <h3 className="font-serif text-lg sm:text-xl font-medium text-ivory">
                      {item.title}
                    </h3>
                    <p className="text-xs text-ivory-muted leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. GOVERNANCE */}
        <section className="py-10 sm:py-14 lg:py-16 border-b border-border-subtle">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <Eyebrow>{a.governanceEyebrow}</Eyebrow>
                <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-2">
                  {a.governanceHeading}
                </h2>
                <GoldDivider className="mt-4 sm:mt-5" />
              </div>
              <Link
                href="/how-it-works#safety"
                className="text-xs uppercase tracking-[0.16em] text-gold-champagne hover:underline inline-flex items-center gap-1.5 shrink-0"
              >
                {a.governanceCtaLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="aestra-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <p className="text-sm text-ivory-muted leading-relaxed max-w-xl">
                {a.governanceDesc}
              </p>
              <div className="flex flex-wrap gap-2 shrink-0">
                {a.governanceTiers.map((tier) => (
                  <span
                    key={tier}
                    className="px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-gold-champagne border border-gold-antique/35 bg-gold-antique/10 rounded-[2px] whitespace-nowrap"
                  >
                    {tier}
                  </span>
                ))}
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
                {a.ctaPrimary}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <a
                href="/api/brochure"
                target="_blank"
                rel="noopener noreferrer"
                className="aestra-btn-secondary"
              >
                <FileText className="w-4 h-4 shrink-0" />
                {a.ctaSecondary}
              </a>
              <Link href="/how-it-works" className="aestra-btn-secondary">
                {a.ctaTertiary}
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
