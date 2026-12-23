import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { DEFAULT_FAQS } from "@/lib/cms/defaults";

export const revalidate = 60;

export default async function FaqPage() {
  let faqs: Array<{ id?: string; category: string; question: string; answer: string }> = DEFAULT_FAQS;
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
      <PublicHeader />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Eyebrow>Frequently Asked Questions</Eyebrow>
          <h1 className="font-serif text-4xl sm:text-5xl font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
            Clarity on Every Standard
          </h1>
          <GoldDivider className="my-5 sm:my-7" />
          <div className="space-y-3.5 sm:space-y-4 mt-7 sm:mt-10">
            {faqs.map((faq, idx) => (
              <div key={faq.id ?? idx} className="aestra-card p-5 sm:p-7">
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic mb-2">
                  {faq.category}
                </p>
                <h2 className="font-serif text-xl sm:text-2xl text-ivory mb-2 sm:mb-3">{faq.question}</h2>
                <p className="text-sm text-ivory-muted leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
