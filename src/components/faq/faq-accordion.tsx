"use client";

import { useState, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  id?: string;
  category: string;
  question: string;
  answer: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  all: "All",
  general: "General",
  operators: "Operators",
  professionals: "Crew",
  verification: "Verification",
  payments: "Payments",
};

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [openKey, setOpenKey] = useState<string | null>(
    faqs.length > 0 ? String(faqs[0].id ?? 0) : null
  );

  const categories = useMemo(() => {
    const present = Array.from(new Set(faqs.map((f) => (f.category || "general").toLowerCase())));
    return ["all", ...present];
  }, [faqs]);

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return faqs;
    return faqs.filter((f) => (f.category || "general").toLowerCase() === selectedCategory);
  }, [faqs, selectedCategory]);

  return (
    <div className="space-y-6 sm:space-y-8 mt-7 sm:mt-10">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setOpenKey(null);
              }}
              className={cn(
                "px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] rounded-[2px] border transition-colors",
                active
                  ? "border-gold-antique bg-gold-antique/15 text-gold-champagne"
                  : "border-border-subtle text-ivory-muted hover:text-ivory hover:border-gold-antique/45"
              )}
            >
              {CATEGORY_LABELS[cat] || cat}
            </button>
          );
        })}
      </div>

      {/* Accordion Items */}
      <div className="space-y-3">
        {filtered.map((faq, idx) => {
          const key = String(faq.id ?? `${faq.category}-${idx}`);
          const isOpen = openKey === key;
          return (
            <div
              key={key}
              className={cn(
                "aestra-card transition-colors overflow-hidden",
                isOpen && "border-gold-antique/60"
              )}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenKey(isOpen ? null : key)}
                className="w-full p-5 sm:p-6 flex items-start justify-between gap-4 text-left"
              >
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic mb-1.5">
                    {CATEGORY_LABELS[(faq.category || "general").toLowerCase()] || faq.category}
                  </p>
                  <h2 className="font-serif text-xl sm:text-2xl text-ivory leading-snug">
                    {faq.question}
                  </h2>
                </div>
                <ChevronDown
                  className={cn(
                    "w-5 h-5 text-gold-metallic shrink-0 mt-1 transition-transform duration-200",
                    isOpen && "rotate-180 text-gold-champagne"
                  )}
                />
              </button>
              {isOpen && (
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0 border-t border-border-subtle/60">
                  <p className="text-sm text-ivory-muted leading-relaxed pt-4">{faq.answer}</p>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-sm text-ivory-muted py-8 text-center">
            No questions published in this category yet.
          </p>
        )}
      </div>
    </div>
  );
}
