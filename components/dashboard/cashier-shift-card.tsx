"use client";

import { ArrowRight, ShoppingCart } from "lucide-react";

import { cn } from "@/lib/utils";

export interface CashierShiftCardProps {
  openedAt: string | null;
  tracksCash: boolean;
  onBackToTill?: () => void;
  onEndShift?: () => void;
  className?: string;
}

export function CashierShiftCard({ openedAt, tracksCash, onBackToTill, onEndShift, className }: CashierShiftCardProps) {
  return (
    <section aria-label="My shift" className={cn("flex flex-col gap-6 rounded-[1.25rem] bg-(--lp-mint) p-6 text-(--lp-mint-ink) sm:p-8", className)}>
      <div className="flex flex-col gap-3">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-(--lp-black) px-3 py-1 text-sm font-medium text-(--lp-black-ink)">
          <span className={cn("size-2 rounded-full", openedAt ? "bg-(--lp-mint)" : "bg-(--lp-raise)")} aria-hidden="true" />
          {openedAt ? `On shift since ${openedAt}` : "No shift open yet"}
        </span>
        <h2 className="text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.035em]">My current shift</h2>
        <p className="max-w-md text-[0.9375rem]">
          {openedAt
            ? tracksCash
              ? "Everything you sell is recorded on this shift. Count the cash in your drawer when you finish."
              : "Everything you sell is recorded on this shift. End it when you finish for the day."
            : "Your shift starts when you begin selling."}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {onBackToTill && (
          <button
            type="button"
            onClick={onBackToTill}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-(--lp-black) px-6 text-base font-medium text-(--lp-black-ink) outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Back to till
          </button>
        )}
        {onEndShift && openedAt && (
          <button
            type="button"
            onClick={onEndShift}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-(--lp-bg) px-6 text-base font-medium text-(--lp-ink) outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
          >
            {tracksCash ? "End shift and count cash" : "End shift"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
