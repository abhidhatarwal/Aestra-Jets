import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { AircraftCrewExplorer } from "@/components/operators/aircraft-crew-explorer";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

const AIRCRAFT_SHOWCASE = [
  {
    id: "light",
    title: "Light Jets",
    examples: "Phenom 300E · Citation CJ4",
    crew: "2 Pilots · Optional Cabin Crew",
    image: "/images/aircraft-light.jpg",
    alt: "Light business jet on private tarmac at dusk",
  },
  {
    id: "midsize",
    title: "Midsize & Super-Midsize",
    examples: "Challenger 350 · Praetor 600",
    crew: "2 Pilots · 1 Cabin Crew",
    image: "/images/aircraft-midsize.jpg",
    alt: "Super-midsize business jet inside dark luxury hangar",
  },
  {
    id: "heavy",
    title: "Heavy Jets",
    examples: "Challenger 650 · Falcon 2000LXS",
    crew: "2–3 Pilots · 1–2 Cabin Crew",
    image: "/images/aircraft-heavy.jpg",
    alt: "Heavy business jet on private airport apron at blue hour",
  },
  {
    id: "ultra",
    title: "Ultra-Long Range",
    examples: "G650ER · Global 7500 · Falcon 8X",
    crew: "3+ Pilots · 2–3 Cabin Crew",
    image: "/images/hero-jet.jpg",
    alt: "Ultra-long-range business jet on tarmac at twilight",
  },
];

export default async function AircraftPage() {
  const c = await loadHomepageContent(false);

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14 sm:space-y-20">
          {/* HERO */}
          <div>
            <Eyebrow>Aircraft Hub</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
              Aircraft Categories We Staff For
            </h1>
            <GoldDivider className="my-5 sm:my-7" />
            <p className="text-sm sm:text-base text-ivory-muted leading-relaxed max-w-3xl">
              Explore private aviation aircraft classes from agile regional light jets to flagship
              ultra-long-range cabins — with indicative crew complements and standard verification
              checklists for both operators and flight crew.
            </p>
            <div className="mt-6 sm:mt-8 flex flex-wrap gap-3 sm:gap-4">
              <a href="#crew-explorer" className="aestra-btn-primary">
                Open Crew Explorer
              </a>
              <Link href="/register?role=professional" className="aestra-btn-secondary">
                Join as Type-Rated Crew
              </Link>
            </div>
          </div>

          {/* 4-CARD PHOTO STRIP */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {AIRCRAFT_SHOWCASE.map((ac) => (
              <Link
                key={ac.id}
                href={`/aircraft?class=${ac.id}#crew-explorer`}
                className="group relative overflow-hidden rounded-[2px] border border-border-subtle hover:border-gold-antique/60 transition-all bg-forest-rich flex flex-col"
              >
                <div className="relative h-44 sm:h-48 overflow-hidden">
                  <Image
                    src={ac.image}
                    alt={ac.alt}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/25 to-transparent" />
                </div>
                <div className="p-4 sm:p-5 space-y-1.5 flex-1 flex flex-col justify-between bg-gradient-to-b from-emerald-dark/80 to-forest-deep">
                  <div>
                    <h2 className="font-serif text-xl text-ivory group-hover:text-gold-champagne transition-colors">
                      {ac.title}
                    </h2>
                    <p className="text-[11px] text-ivory-muted mt-0.5">{ac.examples}</p>
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-gold-metallic pt-2 border-t border-border-subtle/70">
                    {ac.crew}
                  </p>
                </div>
              </Link>
            ))}
          </section>

          {/* INTERACTIVE CREW COMPLEMENT EXPLORER */}
          <Suspense fallback={<div className="aestra-card p-8 text-sm text-ivory-muted">Loading explorer...</div>}>
            <AircraftCrewExplorer />
          </Suspense>
        </div>
      </main>
      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
