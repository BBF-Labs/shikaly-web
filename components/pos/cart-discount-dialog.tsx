"use client";

import { Percent } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import type { TPosDiscount } from "@/interface";
import { discountAmount, pressAmountKey } from "@/lib";
import { cn } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";
import { SellKeypad, type TSellKeypadKey } from "./sell-keypad";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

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
  const { currency, format: formatPrice } = useBusinessCurrency();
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
      description={target ? `On ${formatPrice(target.baseMinor)}.` : undefined}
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
        <div role="radiogroup" aria-label="Discount type" className="grid grid-cols-2 gap-1 rounded-[1rem] bg-(--lp-surface) p-1">
          {(["percent", "amount"] as const).map((option) => (
            <Button
              key={option}
              type="button"
              role="radio"
              aria-checked={mode === option}
              variant={mode === option ? "dark" : "ghost"}
              onClick={() => {
                setMode(option);
                setValue(0);
              }}
              className={cn(
                "h-11 rounded-full text-sm font-semibold",
                mode !== option && "text-(--lp-muted) hover:text-(--lp-ink)",
              )}
            >
              {option === "percent" ? "Percent (%)" : `Amount${currency ? ` (${currency})` : ""}`}
            </Button>
          ))}
        </div>

        <div className="flex items-baseline justify-between gap-3 rounded-[1rem] bg-card px-4 py-3 ring-1 ring-charcoal/5" aria-live="polite">
          <span className="block min-w-0 max-w-full truncate font-display text-4xl font-semibold tracking-tight tabular-nums">
            {mode === "percent" ? `${value}%` : formatPrice(value)}
          </span>
          <span className="text-sm text-(--lp-muted)">−{formatPrice(amount)}</span>
        </div>

        {mode === "percent" && (
          <div className="grid grid-cols-4 gap-2">
            {QUICK_PERCENTS.map((percent) => (
              <Button
                key={percent}
                type="button"
                variant={value === percent ? "dark" : "outline"}
                onClick={() => setValue(percent)}
                aria-pressed={value === percent}
                className="h-12 rounded-[1rem] text-base font-semibold"
              >
                {percent}%
              </Button>
            ))}
          </div>
        )}

        <SellKeypad label="Discount keypad" variant={mode === "amount" ? "amount" : "pin"} onKey={pressKey} />

        {overCap && capPercent !== null && (
          <p role="status" className="rounded-[1rem] bg-ember-soft px-4 py-3 text-sm font-medium text-(--lp-ink)">
            That takes the sale over your {capPercent}% discount limit. A manager will be asked for their PIN.
          </p>
        )}

        <div data-discount-actions className="flex flex-col-reverse gap-2 sm:flex-row">
          {target?.current ? (
            <Button type="button" variant="outline" size="lg" onClick={() => onApply(null)} className="sm:flex-1">
              Remove discount
            </Button>
          ) : (
            <Button type="button" variant="outline" size="lg" onClick={onCancel} className="sm:flex-1">
              Cancel
            </Button>
          )}
          <Button type="button" variant="dark" size="lg" disabled={value <= 0} onClick={() => onApply(discount)} className="sm:flex-1">
            {overCap ? "Ask a manager" : "Apply discount"}
          </Button>
        </div>
      </div>
    </SellDialog>
  );
}
