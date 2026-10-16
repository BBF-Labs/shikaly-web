"use client";

import { Percent } from "lucide-react";
import { useRef, useState } from "react";

import { PillButton } from "@/components/auth";
import type { TPosDiscount } from "@/interface";
import { discountAmount, pressAmountKey } from "@/lib";
import { cn, formatGHS } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";
import { SellKeypad, type TSellKeypadKey } from "./sell-keypad";

const QUICK_PERCENTS = [5, 10, 15, 20];
const MAX_PERCENT = 100;

export interface ICartDiscountTarget {
  /** "Whole sale" or the line's product name. */
  label: string;
  /** What the discount applies to, in pesewas. */
  baseMinor: number;
  current: TPosDiscount | null;
}

export interface CartDiscountDialogProps {
  target: ICartDiscountTarget | null;
  /** The cashier's cap; above it the page asks for a manager's PIN. Null when no cap applies (an approver). */
  capPercent: number | null;
  /** Whether the whole sale's discount would go over the cap with this one, for the warning. */
  exceedsCap: (discount: TPosDiscount) => boolean;
  onCancel: () => void;
  onApply: (discount: TPosDiscount | null) => void;
}

/** A line or whole-sale discount, as a percentage or a cedi amount. */
export function CartDiscountDialog({ target, capPercent, exceedsCap, onCancel, onApply }: CartDiscountDialogProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<TPosDiscount["type"]>(target?.current?.type ?? "percent");
  const [value, setValue] = useState<number>(target?.current?.value ?? 0);

  const discount: TPosDiscount = { type: mode, value };
  const amount = target ? discountAmount(discount, target.baseMinor) : 0;
  const overCap = value > 0 && exceedsCap(discount);

  const pressKey = (key: TSellKeypadKey) => {
    if (mode === "amount") {
      setValue((current) => pressAmountKey(current, key, target?.baseMinor ?? 0));
      return;
    }
    setValue((current) => {
      if (key === "backspace") return Math.floor(current / 10);
      if (key === "clear") return 0;
      const next = Number(`${current}${key}`);
      return next > MAX_PERCENT ? current : next;
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    // The action buttons handle their own Enter.
    if ((event.target as HTMLElement).closest("[data-discount-actions]")) return;
    if (/^\d$/.test(event.key)) pressKey(event.key as TSellKeypadKey);
    else if (event.key === "Backspace") pressKey("backspace");
    else if (event.key === "Enter" && value > 0) {
      event.preventDefault();
      onApply(discount);
    } else return;
    event.preventDefault();
  };

  return (
    <SellDialog
      open={!!target}
      onOpenChange={(open) => !open && onCancel()}
      title={target ? `Discount · ${target.label}` : "Discount"}
      description={target ? `On ${formatGHS(target.baseMinor)}.` : undefined}
      icon={<Percent className="text-ember" aria-hidden="true" />}
      initialFocus={bodyRef}
    >
      <div
        ref={bodyRef}
        tabIndex={-1}
        aria-label="Discount. Type the value, then press Enter."
        className="flex flex-col gap-4 outline-none"
        onKeyDown={handleKeyDown}
      >
        <div role="radiogroup" aria-label="Discount type" className="grid grid-cols-2 gap-1 rounded-full bg-sand p-1">
          {(["percent", "amount"] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={mode === option}
              onClick={() => {
                setMode(option);
                setValue(0);
              }}
              className={cn(
                "pressable h-11 rounded-full text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ember/30",
                mode === option ? "bg-white text-charcoal shadow-[0_1px_2px_rgb(29_30_27/0.08)]" : "text-stone",
              )}
            >
              {option === "percent" ? "Percent (%)" : "Amount (GHS)"}
            </button>
          ))}
        </div>

        <div className="flex items-baseline justify-between gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-charcoal/5" aria-live="polite">
          <span className="font-display text-4xl font-extrabold tracking-tight tabular-nums">
            {mode === "percent" ? `${value}%` : formatGHS(value)}
          </span>
          <span className="text-sm text-stone">−{formatGHS(amount)}</span>
        </div>

        {mode === "percent" && (
          <div className="grid grid-cols-4 gap-2">
            {QUICK_PERCENTS.map((percent) => (
              <button
                key={percent}
                type="button"
                onClick={() => setValue(percent)}
                aria-pressed={value === percent}
                className={cn(
                  "pressable h-12 rounded-2xl text-base font-bold outline-none focus-visible:ring-4 focus-visible:ring-ember/30",
                  value === percent ? "bg-charcoal text-white" : "bg-white ring-1 ring-charcoal/10 hover:bg-sand",
                )}
              >
                {percent}%
              </button>
            ))}
          </div>
        )}

        <SellKeypad label="Discount keypad" variant={mode === "amount" ? "amount" : "pin"} onKey={pressKey} />

        {overCap && capPercent !== null && (
          <p role="status" className="rounded-2xl bg-ember-soft px-4 py-3 text-sm font-medium text-charcoal">
            That takes the sale over your {capPercent}% discount limit. A manager will be asked for their PIN.
          </p>
        )}

        <div data-discount-actions className="flex flex-col-reverse gap-2 sm:flex-row">
          {target?.current ? (
            <PillButton variant="outline" onClick={() => onApply(null)} className="sm:flex-1">
              Remove discount
            </PillButton>
          ) : (
            <PillButton variant="outline" onClick={onCancel} className="sm:flex-1">
              Cancel
            </PillButton>
          )}
          <PillButton variant="dark" disabled={value <= 0} onClick={() => onApply(discount)} className="sm:flex-1">
            {overCap ? "Ask a manager" : "Apply discount"}
          </PillButton>
        </div>
      </div>
    </SellDialog>
  );
}
