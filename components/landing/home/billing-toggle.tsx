"use client";

import { motion } from "framer-motion";
import { useId } from "react";

import type { BillingCycle } from "@/lib";

export interface BillingToggleProps {
  value: BillingCycle;
  onChange: (next: BillingCycle) => void;
  discountPercent: number;
}

const OPTIONS: { value: BillingCycle; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Yearly" },
];

export function BillingToggle({ value, onChange, discountPercent }: BillingToggleProps) {
  const id = useId();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="radiogroup"
        aria-label="Billing period"
        className="flex rounded-full bg-(--lp-raise) p-1"
      >
        {OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={`lp-btn relative h-11 min-w-28 cursor-pointer rounded-full px-5 text-[18px] font-medium ${
                selected ? "text-(--lp-ember-ink)" : "text-(--lp-ink)"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId={`billing-pill-${id}`}
                  className="absolute inset-0 rounded-full bg-(--lp-ember)"
                  transition={{ duration: 0.2, ease: [0.77, 0, 0.175, 1] }}
                />
              )}
              <span className="relative">{option.label}</span>
            </button>
          );
        })}
      </div>
      {discountPercent > 0 && (
        <span className="rounded-full bg-(--lp-green) px-4 py-1.5 text-[16px] font-medium text-(--lp-green-ink)">
          Save {discountPercent}% yearly
        </span>
      )}
    </div>
  );
}
