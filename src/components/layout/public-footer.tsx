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
  const description =
    footerContent?.description ||
    "On-demand workforce platform connecting verified pilots and cabin crew with private aviation operators. We do not operate aircraft or sell flights.";
  const email = footerContent?.email || "fly@aestrajets.com";
  const bottomTagline =
    footerContent?.bottomTagline || "Verified Pilots · Verified Crew · Global Standards";
  const copyright =
    footerContent?.copyright || `© ${new Date().getFullYear()} Aestra Jets. All rights reserved.`;

  const nav = navConfig || DEFAULT_SITE_PAGES.navigation;
  const companyLinks = (nav.footerCompanyLinks || []).filter((l) => l.visible !== false);
  const legalLinks = (nav.footerLegalLinks || []).filter((l) => l.visible !== false);

  return (
    <footer className="border-t border-ivory/[0.07] bg-forest-deep text-ivory-muted">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <AestraLogo size="sm" showText />
            <p className="text-sm leading-relaxed max-w-sm text-ivory-muted">{description}</p>
            <p className="text-sm">
              <a href={`mailto:${email}`} className="text-ivory hover:text-gold-champagne transition-colors">
                {email}
              </a>
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-ivory mb-4">
              {nav.footerCompanyHeading || "Company"}
            </h4>
            <ul className="space-y-2.5 text-sm">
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
            <h4 className="text-xs font-semibold text-ivory mb-4">
              {nav.footerLegalHeading || "Legal"}
            </h4>
            <ul className="space-y-2.5 text-sm">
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

        <div className="border-t border-ivory/[0.07] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory-subtle">
          <p>{copyright}</p>
          <p>{bottomTagline}</p>
        </div>
      </div>
    </footer>
  );
}
