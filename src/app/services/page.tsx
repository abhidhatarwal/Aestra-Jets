import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { PLATFORM_SERVICES } from "@/lib/cms/defaults";

export default function ServicesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Eyebrow>Our Services</Eyebrow>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
            Ten Integrated Workforce Capabilities
          </h1>
          <GoldDivider className="my-5 sm:my-7" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-7 sm:mt-10">
            {PLATFORM_SERVICES.map((svc, idx) => (
              <div key={svc.slug} id={svc.slug} className="aestra-card p-5 sm:p-8 scroll-mt-24">
                <span className="font-serif italic text-xl sm:text-2xl text-gold-metallic tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-ivory mt-2 sm:mt-3 mb-2 sm:mb-3">{svc.title}</h2>
                <p className="text-sm text-ivory-muted leading-relaxed">{svc.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 sm:mt-14 text-center">
            <Link href="/register" className="aestra-btn-primary">Get Started on Aestra Jets</Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
