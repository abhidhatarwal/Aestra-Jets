import Link from "next/link";
import { ShieldCheck, Compass, Handshake, Code2 } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";

const CORPORATE_FUNCTIONS = [
  {
    icon: ShieldCheck,
    title: "Compliance & Verification",
    desc: "Document review analysts and aviation safety specialists supporting DGCA, EASA, FAA, and ICAO verification workflows.",
  },
  {
    icon: Compass,
    title: "Flight Operations",
    desc: "Dispatch-minded operations leads coordinating operator requirements, urgent replacements, and scheduling standards.",
  },
  {
    icon: Handshake,
    title: "Enterprise Partnerships",
    desc: "Relationship managers working directly with charter operators, corporate flight departments, and management companies.",
  },
  {
    icon: Code2,
    title: "Platform Engineering",
    desc: "Full-stack and security engineers building reliable marketplace, privacy, and payment infrastructure.",
  },
];

export default function CareersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-8 sm:space-y-12">
          <div>
            <Eyebrow>Careers</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-5xl font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
              Shape the Future of Aviation Workforce
            </h1>
            <GoldDivider className="my-5 sm:my-7" />
            <p className="text-sm sm:text-base text-ivory-muted leading-relaxed max-w-3xl">
              We welcome enquiries from aviation compliance specialists, verification analysts,
              enterprise operations leads, and software engineers who share our commitment to
              precision and safety.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {CORPORATE_FUNCTIONS.map((fn) => (
              <div key={fn.title} className="aestra-card p-5 sm:p-7 space-y-2.5">
                <fn.icon className="w-5 h-5 text-gold-metallic stroke-[1.5]" />
                <h2 className="font-serif text-xl sm:text-2xl text-ivory">{fn.title}</h2>
                <p className="text-xs sm:text-sm text-ivory-muted leading-relaxed">{fn.desc}</p>
              </div>
            ))}
          </div>

          <div className="luxury-frame bg-emerald-dark p-6 sm:p-10 space-y-3.5 sm:space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory">
              Looking for Flight or Cabin Assignments?
            </h2>
            <p className="text-sm text-ivory-muted leading-relaxed">
              Captains, First Officers, and Cabin Crew should register directly through the
              Aviation Professional Portal to submit qualifications and availability. Corporate
              candidates may send an expression of interest via our contact form.
            </p>
            <div className="pt-2 flex flex-wrap gap-3 sm:gap-4">
              <Link href="/register?role=professional" className="aestra-btn-primary">
                Register as Aviation Professional
              </Link>
              <Link href="/contact" className="aestra-btn-secondary">
                Submit Expression of Interest
              </Link>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
