import Link from "next/link";
import { ShieldCheck, Upload, UserCheck, BellRing } from "lucide-react";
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
        <section id="safety" className="py-10 sm:py-14 lg:py-16 scroll-mt-20 bg-forest-rich">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-6 sm:space-y-8">
            <div>
              <Eyebrow>Safety &amp; Verification</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-2 lg:whitespace-nowrap">
                Every Credential Reviewed. Every Action Audited.
              </h2>
              <GoldDivider className="my-4 sm:my-5" />
              <p className="text-xs sm:text-sm text-ivory-muted leading-relaxed max-w-3xl">
                Human-in-the-loop document verification configured across DGCA, EASA, FAA, and
                ICAO fields. Aestra Jets is a workforce platform — not a regulator, licence issuer,
                or aircraft operator.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                {
                  icon: Upload,
                  step: "Step 01",
                  title: "Private Submission",
                  desc: "Licences, medicals, ratings, and records stay in encrypted private storage — never exposed in public listings.",
                },
                {
                  icon: UserCheck,
                  step: "Step 02",
                  title: "Human Review",
                  desc: "Nothing is auto-verified. Compliance staff review every file, record status, and log an immutable audit trail.",
                },
                {
                  icon: BellRing,
                  step: "Step 03",
                  title: "Expiry Monitoring",
                  desc: "Upcoming expiries surface inside the verification tracker so renewals finish ahead of dispatch.",
                },
                {
                  icon: ShieldCheck,
                  step: "Step 04",
                  title: "Operator Sign-Off",
                  desc: "Safety gates block expired credentials and conflicts; final operational eligibility always rests with the operator.",
                },
              ].map((p) => (
                <div
                  key={p.step}
                  className="luxury-frame bg-emerald-dark p-4 sm:p-5 space-y-2 hover:border-gold-antique/60 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-metallic">
                      {p.step}
                    </span>
                    <p.icon className="w-4 h-4 text-gold-champagne stroke-[1.5]" />
                  </div>
                  <h3 className="font-serif text-lg sm:text-xl font-medium text-ivory leading-snug">
                    {p.title}
                  </h3>
                  <p className="text-xs text-ivory-muted leading-relaxed">{p.desc}</p>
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
