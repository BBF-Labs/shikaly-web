"use client";

import { ChevronUp, X } from "lucide-react";

import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { IPosCartTotals } from "@/interface";
import { formatGHS } from "@/lib/utils";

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
  const empty = totals.itemCount === 0;

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-charcoal/5 bg-cream/95 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden print:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenChange(true)}
            aria-label={`View sale: ${totals.itemCount} items, ${formatGHS(totals.totalMinor)}`}
            className="pressable flex h-14 min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-white px-4 text-left ring-1 ring-charcoal/10 outline-none focus-visible:ring-4 focus-visible:ring-ember/30"
          >
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="text-xs text-stone">
                {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight tabular-nums">{formatGHS(totals.totalMinor)}</span>
            </span>
            <ChevronUp className="size-5 shrink-0 text-stone" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onPay}
            disabled={empty}
            className="pressable h-14 rounded-full bg-ember px-7 text-base font-bold text-white outline-none hover:bg-ember-hover focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-50"
          >
            Pay
          </button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={(next) => onOpenChange(next)}>
        <SheetContent
          side="bottom"
          showClose={false}
          className="h-[88dvh] gap-0 rounded-t-[1.75rem] border-none bg-cream p-2 font-body text-charcoal md:hidden"
        >
          <SheetTitle className="sr-only">Current sale</SheetTitle>
          <div className="flex shrink-0 items-center justify-between px-2 pb-1">
            <span className="h-1.5 w-12 rounded-full bg-charcoal/15" aria-hidden="true" />
            <SheetClose
              aria-label="Close sale"
              className="pressable inline-flex size-12 items-center justify-center rounded-full text-stone outline-none hover:bg-white focus-visible:ring-4 focus-visible:ring-ember/30"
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
