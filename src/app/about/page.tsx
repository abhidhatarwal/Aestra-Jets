import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Lock, FileCheck2, AlertTriangle } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { WORKFLOW_STEPS } from "@/lib/cms/defaults";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export default async function AboutPage() {
  const c = await loadHomepageContent(false);
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1">
        <section className="border-b border-border-subtle py-20 bg-forest-rich">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Eyebrow>About Aestra Jets</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-light text-ivory mt-3">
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

        <section className="py-20 max-w-5xl mx-auto px-5 sm:px-8 space-y-10 border-b border-border-subtle">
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
          <div className="flex flex-wrap gap-4">
            <Link href="/register?role=operator" className="aestra-btn-primary">Partner as Operator</Link>
            <Link href="/register?role=professional" className="aestra-btn-secondary">Join as Crew</Link>
          </div>
        </section>

        {/* HOW IT WORKS (Integrated into About Us) */}
        <section id="how-it-works" className="py-20 border-b border-border-subtle bg-forest-rich scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Eyebrow>How It Works</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-ivory mt-3 lg:whitespace-nowrap">
              A Streamlined Path to Every Mission
            </h2>
            <GoldDivider className="my-7" />
            <div className="space-y-5 mt-10">
              {WORKFLOW_STEPS.map((step, i) => (
                <div key={step.num} className="aestra-card p-7 flex flex-col sm:flex-row gap-6 items-start">
                  <span className="font-serif text-4xl text-gold-metallic w-14 shrink-0 tabular-nums">
                    {step.num}.
                  </span>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-ivory-subtle mb-1">
                      Stage {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="font-serif text-2xl text-ivory mb-2">{step.title}</h3>
                    <p className="text-sm text-ivory-muted leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-12 flex flex-wrap gap-4">
              <Link href="/register?role=operator" className="aestra-btn-primary">Submit a Requirement</Link>
              <Link href="/register?role=professional" className="aestra-btn-secondary">Join the Network</Link>
            </div>
          </div>
        </section>

        {/* SAFETY & VERIFICATION (Integrated into About Us) */}
        <section id="safety" className="py-20 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
            <div>
              <Eyebrow>Safety &amp; Verification</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-light text-ivory mt-3 lg:whitespace-nowrap">
                Every Credential Reviewed. Every Action Audited.
              </h2>
              <GoldDivider className="my-7" />
              <p className="text-base text-ivory-muted leading-relaxed max-w-3xl">
                Trust in business aviation demands more than self-declared checklists. Aestra Jets
                engineers strict human-in-the-loop verification, private document controls, and
                configurable regulatory compliance fields spanning DGCA, EASA, FAA, and ICAO standards.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  icon: FileCheck2,
                  title: "Human Document Review",
                  desc: "Uploaded licences, medical certificates, type ratings, and training records are never auto-verified. Each requires review, status assignment, and expiry logging by authorised staff.",
                },
                {
                  icon: Lock,
                  title: "Private Storage & Masked PII",
                  desc: "Sensitive documents live in private access-controlled storage. Licence numbers, passports, and medical records are never exposed in public marketplace listings.",
                },
                {
                  icon: ShieldCheck,
                  title: "Mandatory Safety Overrides",
                  desc: "A high matching score never overrides missing type ratings, expired mandatory documents, unapproved verification status, or conflicting confirmed assignments.",
                },
                {
                  icon: AlertTriangle,
                  title: "Operator Regulatory Responsibility",
                  desc: "Aestra Jets is not a regulator, licence issuer, or aircraft operator. Direct authority validation is only stated where integrated; final operational suitability rests with authorised operator personnel.",
                },
              ].map((item) => (
                <div key={item.title} className="aestra-card p-8">
                  <item.icon className="w-6 h-6 text-gold-metallic mb-4 stroke-[1.5]" />
                  <h3 className="font-serif text-2xl text-ivory mb-2">{item.title}</h3>
                  <p className="text-sm text-ivory-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        {/* VISION (Moved from Homepage) */}
        <section className="py-20 bg-forest-rich border-t border-border-subtle">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
            <Eyebrow>{c.vision.eyebrow}</Eyebrow>
            <GoldDivider align="center" className="my-7" />
            <blockquote className="font-serif text-2xl sm:text-4xl font-light text-ivory leading-relaxed">
              &ldquo;{c.vision.statement}&rdquo;
            </blockquote>
            <p className="font-serif italic text-gold-metallic text-lg mt-8">
              {c.vision.attribution}
            </p>
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
