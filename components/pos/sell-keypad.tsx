"use client";

import { Delete } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useSound } from "@/hooks/use-sound";
import { cn } from "@/lib/utils";

export type TSellKeypadKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "00" | "." | "clear" | "backspace";

export interface SellKeypadProps {
  onKey: (key: TSellKeypadKey) => void;
  /** `amount` has a "." key; `pin` has "Clear" instead. */
  variant?: "amount" | "pin";
  disabled?: boolean;
  /** Names the group for screen readers, e.g. "Amount keypad". */
  label: string;
  className?: string;
}

const DIGITS: TSellKeypadKey[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** A 3×4 touch keypad with 56px keys. Physical keyboards type straight into the same handler. */
export function SellKeypad({ onKey, variant = "amount", disabled, label, className }: SellKeypadProps) {
  const { play } = useSound();
  const press = (key: TSellKeypadKey) => {
    play("keypad");
    onKey(key);
  };
  const lastRow: TSellKeypadKey[] = variant === "amount" ? [".", "0", "backspace"] : ["clear", "0", "backspace"];

  return (
    <div role="group" aria-label={label} className={cn("grid grid-cols-3 gap-2", className)}>
      {[...DIGITS, ...lastRow].map((key) => (
        <Button
          key={key}
          type="button"
          variant={key === "backspace" || key === "clear" ? "secondary" : "outline"}
          disabled={disabled}
          onClick={() => press(key)}
          aria-label={key === "backspace" ? "Delete last digit" : key === "clear" ? "Clear" : undefined}
          className={cn(
            "h-13 sm:h-14 rounded-full text-xl sm:text-2xl font-semibold",
            key === "backspace" || key === "clear"
              ? "border-[1.5px] border-(--lp-ink)/20 bg-(--lp-surface) text-base font-semibold text-(--lp-muted) hover:text-(--lp-ink)"
              : "border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg) text-(--lp-ink) hover:bg-(--lp-raise)",
          )}
        >
          {key === "backspace" ? <Delete className="size-6" aria-hidden="true" /> : key === "clear" ? "Clear" : key}
        </Button>
      ))}
    </div>
  );
}
