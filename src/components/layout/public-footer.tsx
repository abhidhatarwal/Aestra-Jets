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
  const email = footerContent?.email || "fly@aestrajets.com";
  const copyright =
    footerContent?.copyright || `© ${new Date().getFullYear()} Aestra Jets. All rights reserved.`;

  const nav = navConfig || DEFAULT_SITE_PAGES.navigation;
  // Keep footer compact: essential links only (excluding individual /legal/* & /register duplicates)
  const rawLinks = (nav.footerCompanyLinks || []).filter(
    (l) =>
      l.visible !== false &&
      !l.href.startsWith("/legal") &&
      !l.href.startsWith("/register")
  );
  const essentialLinks =
    rawLinks.length > 0
      ? rawLinks
      : [
          { id: "careers", label: "Careers", href: "/careers", visible: true },
          { id: "faq", label: "FAQ", href: "/faq", visible: true },
          { id: "contact", label: "Contact", href: "/contact", visible: true },
        ];

  return (
    <footer className="border-t border-ivory/[0.07] bg-forest-deep text-ivory-muted">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-7 sm:py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <Link href="/" className="shrink-0 hover:opacity-90 transition-opacity">
            <AestraLogo size="sm" showText />
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]"
          >
            {essentialLinks.map((item) => (
              <Link
                key={item.id || item.href}
                href={item.href}
                className="text-ivory-muted hover:text-ivory transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/legal"
              className="text-ivory-muted hover:text-ivory transition-colors"
            >
              Legal
            </Link>
            <a
              href={`mailto:${email}`}
              className="text-ivory hover:text-gold-champagne transition-colors"
            >
              {email}
            </a>
          </nav>
        </div>

        <div
          aria-hidden="true"
          className="mt-8 sm:mt-10 select-none pointer-events-none text-center font-serif font-light uppercase tracking-[0.2em] text-ivory/[0.045] text-[clamp(2rem,9.2vw,6.75rem)] leading-[0.88] whitespace-nowrap overflow-hidden"
        >
          Aestra Jets
        </div>

        <div className="mt-4 pt-4 border-t border-ivory/[0.06] text-[11px] text-ivory-subtle">
          <p>{copyright}</p>
        </div>
      </div>
    </footer>
  );
}
