import Link from "next/link";
import { AestraLogo } from "@/components/ui/brand-primitives";
import {
  DEFAULT_SITE_PAGES,
  type HomepageContent,
  type SitePagesContent,
} from "@/lib/cms/homepage-schema";

export function PublicFooter({
  footerContent,
  navConfig,
}: {
  footerContent?: HomepageContent["footer"];
  navConfig?: SitePagesContent["navigation"];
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

  const nav = navConfig || DEFAULT_SITE_PAGES.navigation;
  const companyLinks = (nav.footerCompanyLinks || []).filter((l) => l.visible !== false);
  const legalLinks = (nav.footerLegalLinks || []).filter((l) => l.visible !== false);

  return (
    <footer className="border-t border-gold-antique/25 bg-forest-deep text-ivory-muted">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7 sm:gap-10">
          <div className="lg:col-span-2 space-y-3.5 sm:space-y-5">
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
              {nav.footerCompanyHeading || "Company"}
            </h4>
            <ul className="space-y-2.5 text-xs">
              {companyLinks.map((item) => (
                <li key={item.id || item.href}>
                  <Link href={item.href} className="hover:text-ivory transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.22em] text-gold-metallic font-semibold mb-4">
              {nav.footerLegalHeading || "Legal & Governance"}
            </h4>
            <ul className="space-y-2.5 text-xs">
              {legalLinks.map((item) => (
                <li key={item.id || item.href}>
                  <Link href={item.href} className="hover:text-ivory transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="gold-rule mt-8 sm:mt-12 mb-5 sm:mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-ivory-subtle">
          <p>{copyright}</p>
          <p className="tracking-[0.14em] uppercase text-[10px]">{bottomTagline}</p>
        </div>
      </div>
    </footer>
  );
}
