import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { AircraftCrewExplorer } from "@/components/operators/aircraft-crew-explorer";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Airframes",
  description:
    "Explore light, midsize, heavy, and ultra-long-range private jet classes with typical crew complements, ratings, and verification checks.",
};

export default async function AircraftPage() {
  const c = await loadHomepageContent(false);
  const acPage = c.pages.aircraft;

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-5 sm:px-8 py-14 sm:py-20 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-xl">
            <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
              {acPage.heading}
            </h1>
            <p className="text-sm sm:text-base text-ivory-muted font-light leading-relaxed">
              Four private jet classes, typical crew complements, and required ratings.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-sm text-gold-champagne hover:text-ivory transition-colors shrink-0"
          >
            Enquire <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <Suspense fallback={<div className="text-sm text-ivory-muted">Loading aircraft guide...</div>}>
          <AircraftCrewExplorer
            showcase={acPage.showcase}
            disclaimer={acPage.explorerDisclaimer}
          />
        </Suspense>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
