"use client";

import { ChevronUp, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import type { IPosCartTotals } from "@/interface";
import { playSound } from "@/lib/sounds";


export interface CartMobileBarProps {
  totals: IPosCartTotals;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPay: () => void;
  /** The cart panel, shown in the bottom sheet. */
  children: React.ReactNode;
}

/** Phones: a sticky bar with the running total that opens the sale as a bottom sheet. */
export function CartMobileBar({ totals, open, onOpenChange, onPay, children }: CartMobileBarProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const empty = totals.itemCount === 0;

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 bg-(--lp-bg)/95 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden print:hidden">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(true)}
            aria-label={`View sale: ${totals.itemCount} items, ${formatPrice(totals.totalMinor)}`}
            className="flex h-16 min-w-0 flex-1 items-center justify-between gap-2 rounded-full border-0 bg-(--lp-surface) px-5 text-left font-normal"
          >
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="text-base text-(--lp-muted)">
                {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
              </span>
              <span className="text-xl font-semibold tracking-tight tabular-nums">{formatPrice(totals.totalMinor)}</span>
            </span>
            <ChevronUp className="size-5 shrink-0 text-(--lp-muted)" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="accent"
            onClick={() => {
              playSound("keypad");
              onPay();
            }}
            disabled={empty}
            className="h-16 px-8 text-lg font-semibold"
          >
            Pay
          </Button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={(next) => onOpenChange(next)}>
        <SheetContent
          side="bottom"
          showClose={false}
          className="h-[88dvh] gap-0 rounded-t-[1.25rem] border-none bg-(--lp-bg) p-2 font-body text-(--lp-ink) md:hidden"
        >
          <SheetTitle className="sr-only">Current sale</SheetTitle>
          <div className="flex shrink-0 items-center justify-between px-2 pb-1">
            <span className="h-1.5 w-12 rounded-full bg-(--lp-raise)" aria-hidden="true" />
            <SheetClose
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close sale"
                  className="size-12 rounded-full text-(--lp-muted) hover:bg-(--lp-surface)"
                />
              }
            >
              <X className="size-5" aria-hidden="true" />
            </SheetClose>
          </div>
          {children}
        </SheetContent>
      </Sheet>
    </>
  );
}
