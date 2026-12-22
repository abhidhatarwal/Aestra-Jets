import Image from "next/image";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1">
        <section className="border-b border-border-subtle py-20 bg-forest-rich">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <Eyebrow>About Aestra Jets</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-6xl font-light text-ivory mt-3">
              The Infrastructure Behind Every Exceptional Flight
            </h1>
            <GoldDivider className="my-7" />
            <p className="text-lg text-ivory-muted font-light leading-relaxed max-w-3xl">
              Aestra Jets is a private aviation workforce platform connecting verified pilots, cabin
              crew, and qualified aviation professionals with private aircraft owners, charter
              operators, corporate flight departments, and aircraft management companies.
            </p>
          </div>
        </section>

        <section className="py-20 max-w-5xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="relative h-80 w-full border border-gold-antique/30 rounded-[2px] overflow-hidden">
            <Image src="/images/jet-cabin.jpg" alt="Private business jet interior" fill className="object-cover" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-sm text-ivory-muted leading-relaxed">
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
          <div className="luxury-frame bg-emerald-dark p-8">
            <p className="font-serif italic text-gold-metallic text-2xl text-center">
              &ldquo;We do not sell flights. We supply the people who make them possible.&rdquo;
            </p>
          </div>
          <div className="flex gap-4">
            <Link href="/register?role=operator" className="aestra-btn-primary">Partner as Operator</Link>
            <Link href="/register?role=professional" className="aestra-btn-secondary">Join as Crew</Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
