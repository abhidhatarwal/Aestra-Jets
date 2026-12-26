import type { Metadata } from "next";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { FaqAccordion, type FaqItem } from "@/components/faq/faq-accordion";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { DEFAULT_FAQS } from "@/lib/cms/defaults";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers on crew verification, operator onboarding, pilot and cabin crew profiles, scheduling, and payments.",
};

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
    <div className="min-h-screen flex flex-col bg-forest-deep text-ivory">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-8 py-14 sm:py-20">
        <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em]">
          {c.pages.faqPage.heading}
        </h1>
        <FaqAccordion faqs={faqs} />
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
