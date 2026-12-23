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
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Eyebrow>{c.services.eyebrow}</Eyebrow>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
            {c.services.heading}
          </h1>
          <GoldDivider className="my-5 sm:my-7" />

          <div className="space-y-12 sm:space-y-16 mt-8 sm:mt-12">
            {groups.map((group) => (
              <section key={group.title} className="space-y-5 sm:space-y-6">
                <div className="flex items-end justify-between gap-4 border-b border-border-subtle pb-3">
                  <div>
                    <Eyebrow>{group.eyebrow}</Eyebrow>
                    <h2 className="font-serif text-2xl sm:text-3xl text-ivory font-light mt-1">
                      {group.title}
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {group.entries.map(({ svc, idx }) => (
                    <div key={svc.slug} id={svc.slug} className="aestra-card p-5 sm:p-8 scroll-mt-24">
                      <span className="font-serif italic text-xl sm:text-2xl text-gold-metallic tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl text-ivory mt-2 sm:mt-3 mb-2 sm:mb-3">
                        {svc.title}
                      </h3>
                      <p className="text-sm text-ivory-muted leading-relaxed">{svc.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 sm:mt-16 text-center">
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
