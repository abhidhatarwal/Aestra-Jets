import Image from "next/image";
import Link from "next/link";
import { Cpu, ShieldCheck, Lock, FileCheck2, CheckCircle2, MinusCircle } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

const TECHNOLOGY_PILLARS = [
  {
    icon: Cpu,
    title: "Structured Matching Engine",
    desc: "Configurable scoring evaluates aircraft qualification, availability, flight hours, and region — while hard safety gates prevent expired documents or conflicting schedules from bypassing review.",
  },
  {
    icon: ShieldCheck,
    title: "Human-in-the-Loop Verification",
    desc: "No uploaded credential is ever auto-approved. Dedicated internal verification staff review every document, assign expiry dates, and record immutable reviewer history.",
  },
  {
    icon: Lock,
    title: "Role-Governed Security",
    desc: "Granular server-enforced permissions separate executive oversight, compliance reviewers, finance officers, operators, and aviation professionals across private access boundaries.",
  },
  {
    icon: FileCheck2,
    title: "Audit-Ready Architecture",
    desc: "Every verification decision, booking status transition, commercial term agreement, and administrative action writes to an immutable audit log ready for governance reviews.",
  },
];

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

        {/* PLATFORM & TECHNOLOGY */}
        <section className="py-12 sm:py-16 lg:py-20 bg-forest-rich border-y border-border-subtle">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8 sm:space-y-10">
            <div>
              <Eyebrow>Platform &amp; Technology</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-light text-ivory mt-2.5 lg:whitespace-nowrap">
                Digital Precision for Private Aviation
              </h2>
              <GoldDivider className="mt-5" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {TECHNOLOGY_PILLARS.map((item) => (
                <div key={item.title} className="aestra-card p-5 sm:p-8 space-y-3">
                  <item.icon className="w-5 h-5 text-gold-metallic stroke-[1.5]" />
                  <h3 className="font-serif text-xl sm:text-2xl text-ivory">{item.title}</h3>
                  <p className="text-sm text-ivory-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* REGULATORY ROLE & GOVERNANCE CLARITY */}
        <section className="py-12 sm:py-16 lg:py-20 max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
          <div>
            <Eyebrow>Regulatory Clarity</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-2.5">
              Our Role in Aviation Governance
            </h2>
            <GoldDivider className="mt-5" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="aestra-card p-6 sm:p-8 space-y-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold-champagne font-semibold">
                What Aestra Jets Provides
              </p>
              <ul className="space-y-2.5 text-sm text-ivory-muted">
                {[
                  "Structured workforce marketplace & booking workflows",
                  "Configurable DGCA, EASA, FAA & ICAO compliance fields",
                  "Authorised human document review & expiry monitoring",
                  "Private encrypted storage with masked public listings",
                  "Complete audit logs across verifications & assignments",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="aestra-card p-6 sm:p-8 space-y-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-ivory-subtle font-semibold">
                What Remains With Operators &amp; Authorities
              </p>
              <ul className="space-y-2.5 text-sm text-ivory-muted">
                {[
                  "We do not operate aircraft or hold an Air Operator Certificate",
                  "We do not sell charter flights or act as a broker of flights",
                  "We do not issue licences, type ratings, or medical certificates",
                  "Direct authority checks are only stated where integrated",
                  "Final operational eligibility rests with authorised operator personnel",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <MinusCircle className="w-4 h-4 text-ivory-subtle shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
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
