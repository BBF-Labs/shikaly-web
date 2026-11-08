"use client";

import { animate } from "framer-motion";
import { ArrowUp } from "lucide-react";

const DURATION = 0.8;

export function BackToTop() {
  const scrollTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      window.scrollTo(0, 0);
      return;
    }
    animate(window.scrollY, 0, {
      duration: DURATION,
      ease: [0.77, 0, 0.175, 1],
      onUpdate: (value) => window.scrollTo(0, value),
    });
  };

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={scrollTop}
      className="lp-btn flex size-11 cursor-pointer items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink) hover:bg-[#f4702a]"
    >
      <ArrowUp className="size-5" />
    </button>
  );
}
