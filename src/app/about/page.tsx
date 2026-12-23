import Image from "next/image";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export default async function AboutPage() {
  const c = await loadHomepageContent(false);

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1">
        <section className="border-b border-border-subtle py-12 sm:py-16 lg:py-20 bg-forest-rich">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Eyebrow>About Aestra Jets</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-light text-ivory mt-2.5 sm:mt-3">
              The Infrastructure Behind Every Exceptional Flight
            </h1>
            <GoldDivider className="my-5 sm:my-7" />
            <p className="text-base sm:text-lg text-ivory-muted font-light leading-relaxed max-w-3xl">
              Aestra Jets is a private aviation workforce platform connecting verified pilots, cabin
              crew, and qualified aviation professionals with private aircraft owners, charter
              operators, corporate flight departments, and aircraft management companies.
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16 lg:py-20 max-w-6xl mx-auto px-5 sm:px-8 space-y-7 sm:space-y-10">
          <div className="relative h-52 sm:h-72 lg:h-80 w-full border border-gold-antique/30 rounded-[2px] overflow-hidden">
            <Image src="/images/jet-cabin.jpg" alt="Private business jet interior" fill className="object-cover" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 text-sm text-ivory-muted leading-relaxed">
            <p>
              Unlike traditional charter brokers or aircraft management companies, Aestra Jets does
              not operate aircraft, hold an Air Operator Certificate, or sell flights. We solve one
              of the industry&rsquo;s most persistent challenges: fast, reliable, compliant access
              to exceptional crew, precisely when they are needed.
            </p>
            <p>
              From individual sectors and seasonal operations to ferry flights, positioning flights,
              aircraft deliveries, and emergency crew replacements — operators gain the flexibility
              of a full crew bench, without the burden of maintaining one.
            </p>
          </div>
          <div className="luxury-frame bg-emerald-dark p-6 sm:p-8">
            <p className="font-serif italic text-gold-metallic text-xl sm:text-2xl text-center">
              &ldquo;We do not sell flights. We supply the people who make them possible.&rdquo;
            </p>
          </div>
          <div className="flex flex-wrap gap-3 sm:gap-4">
            <Link href="/register?role=operator" className="aestra-btn-primary">Partner as Operator</Link>
            <Link href="/register?role=professional" className="aestra-btn-secondary">Join as Crew</Link>
          </div>
        </section>

        {/* VISION */}
        <section className="py-12 sm:py-16 lg:py-20 bg-forest-rich border-t border-border-subtle">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
            <Eyebrow>{c.vision.eyebrow}</Eyebrow>
            <GoldDivider align="center" className="my-5 sm:my-7" />
            <blockquote className="font-serif text-2xl sm:text-4xl font-light text-ivory leading-relaxed">
              &ldquo;{c.vision.statement}&rdquo;
            </blockquote>
            <p className="font-serif italic text-gold-metallic text-base sm:text-lg mt-6 sm:mt-8">
              {c.vision.attribution}
            </p>
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
