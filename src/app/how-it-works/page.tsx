import Link from "next/link";
import { ShieldCheck, Lock, FileCheck2, AlertTriangle, Upload, UserCheck, BellRing } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { PlatformPreview } from "@/components/how-it-works/platform-preview";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export default async function HowItWorksPage() {
  const c = await loadHomepageContent(false);

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1">
        {/* HOW IT WORKS */}
        <section id="how-it-works" className="py-10 sm:py-14 lg:py-16 border-b border-border-subtle bg-forest-rich scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Eyebrow>How It Works</Eyebrow>
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-ivory mt-2 lg:whitespace-nowrap">
              {c.workflow.heading}
            </h1>
            <GoldDivider className="my-4 sm:my-6" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4 mt-6 sm:mt-8">
              {c.workflow.steps.map((step, i) => (
                <div
                  key={step.num}
                  className="aestra-card p-4 sm:p-5 flex flex-col justify-between gap-2 border-t-gold-antique/50 hover:border-gold-antique/60 transition-colors"
                >
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-metallic tabular-nums">
                      Stage {String(i + 1).padStart(2, "0")}
                    </p>
                    <h2 className="font-serif text-lg sm:text-xl font-medium text-ivory leading-snug">
                      {step.title}
                    </h2>
                    <p className="text-xs text-ivory-muted leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-7 sm:mt-9 flex flex-wrap gap-3">
              <Link href="/register?role=operator" className="aestra-btn-primary">
                Submit a Requirement
              </Link>
              <Link href="/register?role=professional" className="aestra-btn-secondary">
                Join the Network
              </Link>
            </div>
          </div>
        </section>

        {/* INTERACTIVE PLATFORM PREVIEW */}
        <section className="py-12 sm:py-16 lg:py-20 border-b border-border-subtle">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <PlatformPreview />
          </div>
        </section>

        {/* SAFETY & VERIFICATION */}
        <section id="safety" className="py-12 sm:py-16 lg:py-20 scroll-mt-20 bg-forest-rich">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8 sm:space-y-12">
            <div>
              <Eyebrow>Safety &amp; Verification</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
                Every Credential Reviewed. Every Action Audited.
              </h2>
              <GoldDivider className="my-5 sm:my-7" />
              <p className="text-sm sm:text-base text-ivory-muted leading-relaxed max-w-3xl">
                Trust in business aviation demands more than self-declared checklists. Aestra Jets
                engineers strict human-in-the-loop verification, private document controls, and
                configurable regulatory compliance fields spanning DGCA, EASA, FAA, and ICAO
                standards.
              </p>
            </div>

            {/* 3-Step Verification Pipeline */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {[
                {
                  icon: Upload,
                  step: "Step 01",
                  title: "Private Submission",
                  desc: "Crew upload licences, medicals, type ratings, and training records directly into encrypted private storage — never publicly accessible.",
                },
                {
                  icon: UserCheck,
                  step: "Step 02",
                  title: "Authorised Human Review",
                  desc: "Compliance staff inspect every file, verify validity dates, record rejection reasons where needed, and log an immutable reviewer audit entry.",
                },
                {
                  icon: BellRing,
                  step: "Step 03",
                  title: "Continuous Expiry Monitoring",
                  desc: "Documents approaching expiry are surfaced inside the verification tracker so renewals are completed before dispatch readiness is impacted.",
                },
              ].map((p) => (
                <div key={p.step} className="luxury-frame bg-emerald-dark p-5 sm:p-6 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-metallic">
                      {p.step}
                    </span>
                    <p.icon className="w-4 h-4 text-gold-champagne stroke-[1.5]" />
                  </div>
                  <h3 className="font-serif text-xl text-ivory">{p.title}</h3>
                  <p className="text-xs text-ivory-muted leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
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
                <div key={item.title} className="aestra-card p-5 sm:p-8">
                  <item.icon className="w-6 h-6 text-gold-metallic mb-3 sm:mb-4 stroke-[1.5]" />
                  <h3 className="font-serif text-xl sm:text-2xl text-ivory mb-2">{item.title}</h3>
                  <p className="text-sm text-ivory-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
