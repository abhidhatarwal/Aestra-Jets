import { ShieldCheck, Lock, FileCheck2, AlertTriangle } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";

export default function SafetyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-12">
          <div>
            <Eyebrow>Safety & Verification</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-6xl font-light text-ivory mt-3">
              Every Credential Reviewed. Every Action Audited.
            </h1>
            <GoldDivider className="my-7" />
            <p className="text-base text-ivory-muted leading-relaxed max-w-3xl">
              Trust in business aviation demands more than self-declared checklists. Aestra Jets
              engineers strict human-in-the-loop verification, private document controls, and
              configurable regulatory compliance fields spanning DGCA, EASA, FAA, and ICAO standards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: FileCheck2, title: "Human Document Review", desc: "Uploaded licences, medical certificates, type ratings, and training records are never auto-verified. Each requires review, status assignment, and expiry logging by authorised staff." },
              { icon: Lock, title: "Private Storage & Masked PII", desc: "Sensitive documents live in private access-controlled storage. Licence numbers, passports, and medical records are never exposed in public marketplace listings." },
              { icon: ShieldCheck, title: "Mandatory Safety Overrides", desc: "A high matching score never overrides missing type ratings, expired mandatory documents, unapproved verification status, or conflicting confirmed assignments." },
              { icon: AlertTriangle, title: "Operator Regulatory Responsibility", desc: "Aestra Jets is not a regulator, licence issuer, or aircraft operator. Direct authority validation is only stated where integrated; final operational suitability rests with authorised operator personnel." },
            ].map((item) => (
              <div key={item.title} className="aestra-card p-8">
                <item.icon className="w-6 h-6 text-gold-metallic mb-4 stroke-[1.5]" />
                <h2 className="font-serif text-2xl text-ivory mb-2">{item.title}</h2>
                <p className="text-sm text-ivory-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
