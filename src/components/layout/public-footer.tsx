import Link from "next/link";
import { AestraLogo } from "@/components/ui/brand-primitives";
import type { HomepageContent } from "@/lib/cms/homepage-schema";

export function PublicFooter({
  footerContent,
}: {
  footerContent?: HomepageContent["footer"];
}) {
  const tagline = footerContent?.tagline || "Redefining Aviation Workforce.";
  const description =
    footerContent?.description ||
    "Aestra Jets is a private aviation workforce infrastructure platform connecting verified pilots, cabin crew, and aviation professionals with discerning operators. We do not operate aircraft or sell flights.";
  const email = footerContent?.email || "fly@aestrajets.com";
  const websiteText = footerContent?.websiteText || "www.aestrajets.com";
  const bottomTagline =
    footerContent?.bottomTagline || "Verified Pilots · Verified Crew · Global Standards";
  const copyright =
    footerContent?.copyright || `© ${new Date().getFullYear()} Aestra Jets. All rights reserved.`;

  return (
    <footer className="border-t border-gold-antique/25 bg-forest-deep text-ivory-muted">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-5">
            <AestraLogo size="md" showText />
            <p className="font-serif italic text-gold-metallic text-lg">{tagline}</p>
            <p className="text-xs leading-relaxed max-w-sm text-ivory-muted">{description}</p>
            <div className="pt-2 space-y-1.5 text-xs">
              <p>
                <span className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic mr-2">
                  Enquiries
                </span>
                <a href={`mailto:${email}`} className="text-ivory hover:text-gold-champagne">
                  {email}
                </a>
              </p>
              <p>
                <span className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic mr-2">
                  Online
                </span>
                <span className="text-ivory">{websiteText}</span>
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.22em] text-gold-metallic font-semibold mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/about" className="hover:text-ivory transition-colors">About Aestra Jets</Link></li>
              <li><Link href="/services" className="hover:text-ivory transition-colors">Our Services</Link></li>
              <li><Link href="/about#how-it-works" className="hover:text-ivory transition-colors">How It Works</Link></li>
              <li><Link href="/about#safety" className="hover:text-ivory transition-colors">Safety &amp; Verification</Link></li>
              <li><Link href="/careers" className="hover:text-ivory transition-colors">Careers</Link></li>
              <li><Link href="/faq" className="hover:text-ivory transition-colors">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-ivory transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.22em] text-gold-metallic font-semibold mb-4">
              Portals
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/operators" className="hover:text-ivory transition-colors">For Operators</Link></li>
              <li><Link href="/#crew" className="hover:text-ivory transition-colors">For Pilots &amp; Cabin Crew</Link></li>
              <li><Link href="/register?role=operator" className="hover:text-ivory transition-colors">Register Organisation</Link></li>
              <li><Link href="/register?role=professional" className="hover:text-ivory transition-colors">Register as Crew</Link></li>
              <li><Link href="/login" className="hover:text-ivory transition-colors">Portal Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.22em] text-gold-metallic font-semibold mb-4">
              Legal & Governance
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/legal/privacy" className="hover:text-ivory transition-colors">Privacy Policy</Link></li>
              <li><Link href="/legal/terms" className="hover:text-ivory transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/legal/cookies" className="hover:text-ivory transition-colors">Cookie Policy</Link></li>
              <li><Link href="/legal/operator-agreement" className="hover:text-ivory transition-colors">Operator Agreement</Link></li>
              <li><Link href="/legal/professional-agreement" className="hover:text-ivory transition-colors">Professional Agreement</Link></li>
              <li><Link href="/legal/refund-policy" className="hover:text-ivory transition-colors">Payment & Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="gold-rule mt-12 mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-ivory-subtle">
          <p>{copyright}</p>
          <p className="tracking-[0.14em] uppercase text-[10px]">{bottomTagline}</p>
        </div>
      </div>
    </footer>
  );
}
