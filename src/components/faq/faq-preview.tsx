"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ArrowRight } from "lucide-react";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { cn } from "@/lib/utils";

export interface PreviewFaq {
  id?: string;
  question: string;
  answer: string;
}

export function FaqPreview({
  faqs,
  eyebrow = "Quick Answers",
  heading = "Frequently Asked Questions",
  ctaLabel = "View All FAQs",
}: {
  faqs: PreviewFaq[];
  eyebrow?: string;
  heading?: string;
  ctaLabel?: string;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-forest-rich border-b border-border-subtle">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-2">
              {heading}
            </h2>
            <GoldDivider className="mt-4" />
          </div>
          <Link
            href="/faq"
            className="text-xs uppercase tracking-[0.16em] text-gold-champagne hover:underline inline-flex items-center gap-1.5 shrink-0"
          >
            {ctaLabel}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-2.5">
          {faqs.slice(0, 3).map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={faq.id ?? idx}
                className={cn(
                  "aestra-card transition-colors overflow-hidden",
                  isOpen && "border-gold-antique/60"
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                >
                  <span className="font-serif text-lg sm:text-xl text-ivory leading-snug">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-gold-metallic shrink-0 transition-transform duration-200",
                      isOpen && "rotate-180 text-gold-champagne"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 border-t border-border-subtle/60">
                    <p className="text-xs sm:text-sm text-ivory-muted leading-relaxed pt-3">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
