import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Corporate expressions of interest across compliance, operations, enterprise partnerships, and engineering at Aestra Jets.",
};

export default async function CareersPage() {
  const c = await loadHomepageContent(false);
  const k = c.pages.careers;

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-5 sm:px-8 py-14 sm:py-20 space-y-12">
        <div className="space-y-3 max-w-xl">
          <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
            {k.heading}
          </h1>
          <p className="text-base text-ivory-muted font-light leading-relaxed">{k.intro}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-7 border-t border-ivory/10 pt-8">
          {k.functions.map((fn, idx) => (
            <div key={idx} className="space-y-1.5">
              <span className="text-xs text-gold-metallic tabular-nums">0{idx + 1}</span>
              <h2 className="text-lg font-medium text-ivory">{fn.title}</h2>
              <p className="text-sm text-ivory-muted leading-relaxed">{fn.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#0c1a12] border border-ivory/[0.08] rounded-[6px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-light text-ivory">{k.boxHeading}</h2>
            <p className="text-sm text-ivory-muted leading-relaxed">{k.boxDesc}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/register?role=professional" className="aestra-btn-primary">
              {k.primaryCta} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="aestra-btn-secondary">
              {k.secondaryCta}
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
