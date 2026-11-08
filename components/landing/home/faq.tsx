"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";

export interface FaqItem {
  question: string;
  answer: string;
}

export function Faq({ title, items }: { title: string; items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="lp-chapter bg-(--lp-bg) px-2.5 py-16 lg:px-6 lg:py-24">
      <div className="grid gap-8 lg:grid-cols-12">
        <h2
          data-reveal="0"
          className="lp-head text-[clamp(2.25rem,4.4vw,4.5rem)] lg:col-span-4 lg:px-4"
        >
          {title}
        </h2>
        <ul className="grid gap-2 lg:col-span-8">
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <li
                key={item.question}
                data-reveal={String(Math.min(i, 4))}
                className="rounded-[1.25rem] bg-(--lp-surface)"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 p-5 text-left text-[20px] font-semibold"
                >
                  {item.question}
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)"
                  >
                    <Plus className="size-5" aria-hidden="true" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[60ch] px-5 pb-5 text-[18px] text-(--lp-muted)">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
