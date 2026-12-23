import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { FaqAccordion, type FaqItem } from "@/components/faq/faq-accordion";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { DEFAULT_FAQS } from "@/lib/cms/defaults";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export default async function FaqPage() {
  const c = await loadHomepageContent(false);
  let faqs: FaqItem[] = DEFAULT_FAQS;
  try {
    if (isSupabaseMode()) {
      const { data } = await getSupabaseAdmin()
        .from("faqs")
        .select("id, category, question, answer")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });
      if (data && data.length > 0) faqs = data;
    }
  } catch {
    // Graceful fallback to defaults
  }

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Eyebrow>{c.pages.faqPage.eyebrow}</Eyebrow>
          <h1 className="font-serif text-4xl sm:text-5xl font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
            {c.pages.faqPage.heading}
          </h1>
          <GoldDivider className="my-5 sm:my-7" />
          <FaqAccordion faqs={faqs} />
        </div>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
