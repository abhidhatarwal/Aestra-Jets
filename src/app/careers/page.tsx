import Link from "next/link";
import { ShieldCheck, Compass, Handshake, Code2 } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

const FUNCTION_ICONS = [ShieldCheck, Compass, Handshake, Code2];

export default async function CareersPage() {
  const c = await loadHomepageContent(false);
  const k = c.pages.careers;

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-8 sm:space-y-12">
          <div>
            <Eyebrow>{k.eyebrow}</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-5xl font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
              {k.heading}
            </h1>
            <GoldDivider className="my-5 sm:my-7" />
            <p className="text-sm sm:text-base text-ivory-muted leading-relaxed max-w-3xl">
              {k.intro}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {k.functions.map((fn, idx) => {
              const Icon = FUNCTION_ICONS[idx % FUNCTION_ICONS.length];
              return (
                <div key={idx} className="aestra-card p-5 sm:p-7 space-y-2.5">
                  <Icon className="w-5 h-5 text-gold-metallic stroke-[1.5]" />
                  <h2 className="font-serif text-xl sm:text-2xl text-ivory">{fn.title}</h2>
                  <p className="text-xs sm:text-sm text-ivory-muted leading-relaxed">{fn.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="luxury-frame bg-emerald-dark p-6 sm:p-10 space-y-3.5 sm:space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory">{k.boxHeading}</h2>
            <p className="text-sm text-ivory-muted leading-relaxed">{k.boxDesc}</p>
            <div className="pt-2 flex flex-wrap gap-3 sm:gap-4">
              <Link href="/register?role=professional" className="aestra-btn-primary">
                {k.primaryCta}
              </Link>
              <Link href="/contact" className="aestra-btn-secondary">
                {k.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
