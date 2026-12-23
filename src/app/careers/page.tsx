import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";

export default function CareersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-7 sm:space-y-10">
          <div>
            <Eyebrow>Careers</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-5xl font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
              Shape the Future of Aviation Workforce
            </h1>
            <GoldDivider className="my-5 sm:my-7" />
            <p className="text-sm sm:text-base text-ivory-muted leading-relaxed">
              We welcome enquiries from aviation compliance specialists, verification analysts,
              enterprise operations leads, and software engineers who share our commitment to
              precision and safety.
            </p>
          </div>
          <div className="luxury-frame bg-emerald-dark p-6 sm:p-10 space-y-3.5 sm:space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory">Looking for Flight or Cabin Assignments?</h2>
            <p className="text-sm text-ivory-muted">
              Captains, First Officers, and Cabin Crew should register directly through the
              Aviation Professional Portal to submit qualifications and availability.
            </p>
            <div className="pt-2 flex flex-wrap gap-3 sm:gap-4">
              <Link href="/register?role=professional" className="aestra-btn-primary">Register as Aviation Professional</Link>
              <Link href="/contact" className="aestra-btn-secondary">General Corporate Enquiries</Link>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
