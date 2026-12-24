import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { AircraftCrewExplorer } from "@/components/operators/aircraft-crew-explorer";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export default async function AircraftPage() {
  const c = await loadHomepageContent(false);
  const acPage = c.pages.aircraft;

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-6xl mx-auto w-full px-5 sm:px-8 py-16 sm:py-24 space-y-16 sm:space-y-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
              {acPage.heading}
            </h1>
            <p className="text-base text-ivory-muted font-light leading-relaxed">{acPage.intro}</p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-sm text-gold-champagne hover:text-ivory transition-colors shrink-0"
          >
            Enquire <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {acPage.showcase.map((ac) => (
            <Link
              key={ac.id}
              href={`/aircraft?class=${ac.id}#crew-explorer`}
              className="group relative h-64 sm:h-72 overflow-hidden rounded-[6px] bg-[#0b1a12]"
            >
              <Image
                src={ac.imageUrl || "/images/hero-jet.jpg"}
                alt={ac.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-medium text-ivory">{ac.title}</h2>
                  <ArrowUpRight className="w-4 h-4 text-ivory/70 group-hover:text-gold-champagne transition-colors shrink-0" />
                </div>
                <p className="text-xs text-ivory/70">{ac.examples}</p>
              </div>
            </Link>
          ))}
        </section>

        <Suspense fallback={<div className="text-sm text-ivory-muted">Loading explorer...</div>}>
          <AircraftCrewExplorer
            eyebrow={acPage.explorerEyebrow}
            heading={acPage.explorerHeading}
            description={acPage.explorerDesc}
            disclaimer={acPage.explorerDisclaimer}
          />
        </Suspense>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
