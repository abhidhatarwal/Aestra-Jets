import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { LEGAL_DOCUMENTS, LEGAL_NAV_LIST } from "@/lib/legal/documents";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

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
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 py-10 sm:py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-7 sm:space-y-10">
          {/* Header */}
          <div className="space-y-3 sm:space-y-4">
            <Eyebrow>{doc.eyebrow}</Eyebrow>
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-ivory leading-tight">
              {doc.title}
            </h1>
            <GoldDivider />
            <p className="text-xs uppercase tracking-[0.16em] text-ivory-subtle">
              Effective Date: {doc.effectiveDate} · Applies to www.aestrajets.com
            </p>
            <p className="text-sm sm:text-base text-ivory-muted leading-relaxed max-w-3xl">
              {doc.summary}
            </p>
          </div>

          {/* Quick Legal Document Navigation */}
          <nav
            aria-label="Legal documents"
            className="flex flex-wrap gap-2 border-y border-border-subtle py-3 sm:py-4"
          >
            {LEGAL_NAV_LIST.map((item) => {
              const active = item.slug === doc.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/legal/${item.slug}`}
                  className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] rounded-[2px] border transition-colors ${
                    active
                      ? "border-gold-antique bg-gold-antique/15 text-gold-champagne"
                      : "border-border-subtle text-ivory-muted hover:text-ivory hover:border-gold-antique/45"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Document Body */}
          <article className="aestra-card p-5 sm:p-10 space-y-6 sm:space-y-9">
            {doc.sections.map((section) => (
              <section key={section.heading} className="space-y-2.5 sm:space-y-3">
                <h2 className="font-serif text-xl sm:text-2xl text-ivory">{section.heading}</h2>
                <div className="space-y-3 text-sm text-ivory-muted leading-relaxed">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1 pl-1">
                      {section.bullets.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="text-gold-antique text-[10px] mt-1.5 shrink-0">◆</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </article>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-ivory-subtle pt-2">
            <p>
              Questions about this document? Contact{" "}
              <a href="mailto:fly@aestrajets.com" className="text-gold-champagne hover:underline">
                fly@aestrajets.com
              </a>
            </p>
            <Link href="/" className="text-gold-champagne hover:underline">
              Back to Homepage
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
