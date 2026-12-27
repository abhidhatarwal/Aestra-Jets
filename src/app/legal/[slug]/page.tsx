import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { LEGAL_DOCUMENTS, LEGAL_NAV_LIST } from "@/lib/legal/documents";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = LEGAL_DOCUMENTS[slug];
  if (!doc) return { title: "Legal" };
  return {
    title: doc.title,
    description: doc.summary,
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_DOCUMENTS[slug];
  if (!doc) notFound();
  const c = await loadHomepageContent(false);

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main id="top" className="flex-1 py-12 sm:py-16 lg:py-20 scroll-mt-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
          <Link
            href="/legal"
            className="inline-flex items-center gap-1.5 text-xs text-ivory-muted hover:text-gold-champagne transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Legal &amp; Policies
          </Link>

          <div className="space-y-3">
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-ivory leading-tight tracking-[-0.02em]">
              {doc.title}
            </h1>
            <p className="text-xs text-ivory-subtle">
              Effective {doc.effectiveDate} · www.aestrajets.com
            </p>
            <p className="text-sm sm:text-base text-ivory-muted font-light leading-relaxed max-w-3xl">
              {doc.summary}
            </p>
          </div>

          <nav
            aria-label="Legal documents"
            className="flex flex-wrap gap-2 border-y border-ivory/10 py-3"
          >
            {LEGAL_NAV_LIST.map((item) => {
              const active = item.slug === doc.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/legal/${item.slug}`}
                  className={`px-3 py-1.5 text-xs rounded-[4px] border transition-colors ${
                    active
                      ? "border-gold-antique/60 bg-gold-antique/10 text-gold-champagne"
                      : "border-ivory/10 text-ivory-muted hover:text-ivory hover:border-ivory/25"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <article className="bg-[#0c1a12] border border-ivory/[0.08] rounded-[6px] p-6 sm:p-10 space-y-8">
            {doc.sections.length > 3 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 pb-5 border-b border-ivory/[0.07] text-xs">
                {doc.sections.map((s, idx) => (
                  <a
                    key={s.heading}
                    href={`#section-${idx + 1}`}
                    className="text-ivory-subtle hover:text-gold-champagne transition-colors"
                  >
                    {idx + 1}. {s.heading}
                  </a>
                ))}
              </div>
            )}
            {doc.sections.map((section, idx) => (
              <section key={section.heading} id={`section-${idx + 1}`} className="space-y-3 scroll-mt-24">
                <h2 className="font-serif text-xl sm:text-2xl font-light text-ivory">
                  {section.heading}
                </h2>
                <div className="space-y-3 text-sm text-ivory-muted leading-relaxed">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1 pl-1">
                      {section.bullets.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-gold-antique mt-2 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </article>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-ivory-subtle">
            <p>
              Questions about this document? Contact{" "}
              <a href="mailto:fly@aestrajets.com" className="text-gold-champagne hover:underline">
                fly@aestrajets.com
              </a>
            </p>
            <a href="#top" className="text-gold-champagne hover:underline shrink-0">
              Back to top &uarr;
            </a>
          </div>
        </div>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
