"use client";

import { Delete } from "lucide-react";

import { cn } from "@/lib/utils";

export type TSellKeypadKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "00" | "clear" | "backspace";

export interface SellKeypadProps {
  onKey: (key: TSellKeypadKey) => void;
  /** `amount` has a "00" key; `pin` has "Clear" instead. */
  variant?: "amount" | "pin";
  disabled?: boolean;
  /** Names the group for screen readers, e.g. "Amount keypad". */
  label: string;
  className?: string;
}

const DIGITS: TSellKeypadKey[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** A 3×4 touch keypad with 56px keys. Physical keyboards type straight into the same handler. */
export function SellKeypad({ onKey, variant = "amount", disabled, label, className }: SellKeypadProps) {
  const lastRow: TSellKeypadKey[] = variant === "amount" ? ["00", "0", "backspace"] : ["clear", "0", "backspace"];

  return (
    <div role="group" aria-label={label} className={cn("grid grid-cols-3 gap-2", className)}>
      {[...DIGITS, ...lastRow].map((key) => (
        <button
          key={key}
          type="button"
          disabled={disabled}
          onClick={() => onKey(key)}
          aria-label={key === "backspace" ? "Delete last digit" : key === "clear" ? "Clear" : undefined}
          className={cn(
            "pressable flex h-14 items-center justify-center rounded-2xl font-display text-2xl font-extrabold text-charcoal outline-none focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-50",
            key === "backspace" || key === "clear"
              ? "bg-sand text-base font-semibold text-stone hover:bg-ember-soft hover:text-charcoal"
              : "bg-white shadow-[0_1px_2px_rgb(29_30_27/0.06)] ring-1 ring-charcoal/5 hover:bg-sand",
          )}
        >
          {key === "backspace" ? <Delete className="size-6" aria-hidden="true" /> : key === "clear" ? "Clear" : key}
        </button>
      ))}
    </div>
  );
}
