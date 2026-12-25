"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
                "relative px-3.5 py-1.5 text-xs font-medium rounded-[4px] border transition-colors overflow-hidden",
                active
                  ? "border-gold-antique/55 text-gold-champagne"
                  : "border-ivory/[0.09] text-ivory-muted hover:text-ivory hover:border-ivory/25"
              )}
            >
              {active && (
                <motion.span
                  layoutId="faq-category-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 bg-gold-antique/12"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{CATEGORY_LABELS[cat] || cat}</span>
            </button>
          );
        })}
      </div>

      {/* Accordion Items */}
      <div className="space-y-2.5">
        {filtered.map((faq, idx) => {
          const key = String(faq.id ?? `${faq.category}-${idx}`);
          const isOpen = openKey === key;
          return (
            <div
              key={key}
              className={cn(
                "rounded-[6px] border bg-[#0c1a12] transition-colors overflow-hidden",
                isOpen ? "border-gold-antique/45" : "border-ivory/[0.08] hover:border-ivory/15"
              )}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenKey(isOpen ? null : key)}
                className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-[11px] font-medium text-gold-metallic">
                    {CATEGORY_LABELS[(faq.category || "general").toLowerCase()] || faq.category}
                  </p>
                  <h2 className="font-serif text-xl sm:text-2xl font-light text-ivory leading-snug">
                    {faq.question}
                  </h2>
                </div>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-ivory-subtle shrink-0 transition-transform duration-200",
                    isOpen && "rotate-180 text-gold-champagne"
                  )}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden border-t border-ivory/[0.07]"
                  >
                    <p className="px-5 sm:px-6 pb-5 pt-4 text-sm text-ivory-muted leading-relaxed">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-sm text-ivory-muted py-8 text-center">
            No questions in this category yet.
          </p>
        )}
      </div>
    </div>
  );
}
