import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { LEGAL_DOCUMENTS, LEGAL_NAV_LIST } from "@/lib/legal/documents";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Legal & Policies",
  description:
    "Privacy Policy, Terms and Conditions, Cookie Policy, Operator Agreement, Professional Agreement, and Payment Policy for Aestra Jets.",
};

export default async function LegalIndexPage() {
  const c = await loadHomepageContent(false);

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-8 py-16 sm:py-24 space-y-12">
        <div className="space-y-3 max-w-2xl">
          <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
            Legal &amp; Policies
          </h1>
          <p className="text-sm sm:text-base text-ivory-muted font-light leading-relaxed">
            Platform agreements, privacy standards, and commercial policies governing Aestra Jets.
          </p>
        </div>

        <div className="border-t border-ivory/10 divide-y divide-ivory/10">
          {LEGAL_NAV_LIST.map((item) => {
            const doc = LEGAL_DOCUMENTS[item.slug];
            return (
              <Link
                key={item.slug}
                href={`/legal/${item.slug}`}
                className="group py-6 flex items-start justify-between gap-6 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <h2 className="font-serif text-2xl font-light text-ivory group-hover:text-gold-champagne transition-colors">
                    {doc?.title || item.label}
                  </h2>
                  {doc?.summary && (
                    <p className="text-sm text-ivory-muted font-light leading-relaxed line-clamp-2 max-w-2xl">
                      {doc.summary}
                    </p>
                  )}
                  {doc?.effectiveDate && (
                    <p className="text-xs text-ivory-subtle pt-0.5">
                      Effective {doc.effectiveDate}
                    </p>
                  )}
                </div>
                <ArrowUpRight className="w-4 h-4 text-ivory-subtle group-hover:text-gold-champagne shrink-0 mt-1.5 transition-colors" />
              </Link>
            );
          })}
        </div>

        <p className="text-xs text-ivory-subtle pt-2">
          Questions? Email{" "}
          <a href={`mailto:${c.footer.email || "fly@aestrajets.com"}`} className="text-gold-champagne hover:underline">
            {c.footer.email || "fly@aestrajets.com"}
          </a>
        </p>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
