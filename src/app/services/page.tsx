import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileDown } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { RevealBlock, SpotlightCard } from "@/components/motion/motion-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export default async function ServicesPage() {
  const c = await loadHomepageContent(false);
  const items = c.services.items;
  const pillars = c.pages.servicesMeta.pillars;
  const bySlug = new Map(items.map((svc, idx) => [svc.slug, { svc, idx }]));

  const usedSlugs = new Set<string>();
  const groups = pillars
    .map((pillar) => {
      const matched = pillar.slugs
        .map((s) => {
          const entry = bySlug.get(s);
          if (entry) usedSlugs.add(s);
          return entry;
        })
        .filter(Boolean) as Array<{ svc: (typeof items)[number]; idx: number }>;
      return { ...pillar, entries: matched };
    })
    .filter((g) => g.entries.length > 0);

  const leftovers = items
    .map((svc, idx) => ({ svc, idx }))
    .filter(({ svc }) => !usedSlugs.has(svc.slug));
  if (leftovers.length > 0) {
    groups.push({ eyebrow: "More", title: "Additional", slugs: [], entries: leftovers });
  }

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-5 sm:px-8 py-14 sm:py-20 space-y-14">
        <div className="space-y-3 max-w-2xl">
          <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
            {c.services.heading}
          </h1>
          <p className="text-base text-ivory-muted font-light leading-relaxed">
            Source, verify, schedule, and settle private aviation crew in one platform.
          </p>
        </div>

        <div className="space-y-12">
          {groups.map((group) => (
            <section key={group.title} className="space-y-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-metallic border-b border-ivory/10 pb-3">
                {group.title}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {group.entries.map(({ svc, idx }, eIdx) => (
                  <RevealBlock key={svc.slug} delay={Math.min(eIdx * 0.05, 0.25)}>
                    <SpotlightCard className="h-full rounded-[6px] border border-ivory/[0.07] bg-[#0a1810] p-5 sm:p-6 hover:border-gold-antique/35 transition-colors">
                      <div id={svc.slug} className="space-y-1.5 scroll-mt-24">
                        <div className="flex items-baseline gap-3">
                          <span className="text-xs text-ivory-subtle tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <h3 className="text-lg font-medium text-ivory">{svc.title}</h3>
                        </div>
                        <p className="text-sm text-ivory-muted leading-relaxed pl-7">{svc.desc}</p>
                      </div>
                    </SpotlightCard>
                  </RevealBlock>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="border-t border-ivory/10 pt-10 flex flex-wrap items-center gap-3 sm:gap-4">
          <Link href="/register" className="aestra-btn-primary">
            {c.pages.servicesMeta.ctaLabel} <ArrowRight className="w-4 h-4" />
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
