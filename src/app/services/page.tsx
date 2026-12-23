import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

const SERVICE_PILLARS: Array<{ title: string; eyebrow: string; slugs: string[] }> = [
  {
    eyebrow: "Pillar I",
    title: "Crew Supply",
    slugs: [
      "verified-pilot-network",
      "cabin-crew-solutions",
      "on-demand-flight-crew",
      "emergency-crew-replacement",
    ],
  },
  {
    eyebrow: "Pillar II",
    title: "Verification & Compliance",
    slugs: ["crew-verification", "crew-scheduling"],
  },
  {
    eyebrow: "Pillar III",
    title: "Operations & Payments",
    slugs: [
      "secure-booking",
      "payment-management",
      "workforce-solutions",
      "enterprise-crew-support",
    ],
  },
];

export default async function ServicesPage() {
  const c = await loadHomepageContent(false);
  const items = c.services.items;
  const bySlug = new Map(items.map((svc, idx) => [svc.slug, { svc, idx }]));

  const usedSlugs = new Set<string>();
  const groups = SERVICE_PILLARS.map((pillar) => {
    const matched = pillar.slugs
      .map((s) => {
        const entry = bySlug.get(s);
        if (entry) usedSlugs.add(s);
        return entry;
      })
      .filter(Boolean) as Array<{ svc: (typeof items)[number]; idx: number }>;
    return { ...pillar, entries: matched };
  }).filter((g) => g.entries.length > 0);

  const leftovers = items
    .map((svc, idx) => ({ svc, idx }))
    .filter(({ svc }) => !usedSlugs.has(svc.slug));
  if (leftovers.length > 0) {
    groups.push({
      eyebrow: "Additional",
      title: "Platform Capabilities",
      slugs: [],
      entries: leftovers,
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-10 sm:py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Eyebrow>{c.services.eyebrow}</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-5xl font-light text-ivory mt-2 lg:whitespace-nowrap">
            {c.services.heading}
          </h1>
          <GoldDivider className="my-4 sm:my-6" />

          <div className="space-y-8 sm:space-y-10 mt-6 sm:mt-8">
            {groups.map((group) => (
              <section key={group.title} className="space-y-3.5 sm:space-y-4">
                <div className="flex items-baseline gap-3 border-b border-border-subtle pb-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic font-semibold shrink-0">
                    {group.eyebrow}
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl text-ivory font-light">
                    {group.title}
                  </h2>
                </div>

                <div
                  className={
                    group.entries.length >= 4
                      ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
                      : "grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4"
                  }
                >
                  {group.entries.map(({ svc, idx }) => (
                    <div
                      key={svc.slug}
                      id={svc.slug}
                      className="aestra-card p-4 sm:p-5 scroll-mt-24 space-y-1.5 hover:border-gold-antique/50 transition-colors"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-lg sm:text-xl font-medium text-ivory leading-snug">
                          {svc.title}
                        </h3>
                        <span className="text-[11px] font-semibold text-gold-metallic tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <p className="text-xs text-ivory-muted leading-relaxed">{svc.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 sm:mt-12 text-center">
            <Link href="/register" className="aestra-btn-primary">
              Get Started on Aestra Jets
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
