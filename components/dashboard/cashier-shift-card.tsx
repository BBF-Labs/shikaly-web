"use client";

import { ArrowRight, ShoppingCart } from "lucide-react";

import { cn } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface CashierShiftCardProps {
  openedAt?: string;
  openingFloatMinor?: number;
  salesMinor?: number;
  transactionsCount?: number;
  heldCartsCount?: number;
  receiptSeries?: string;
  onBackToTill?: () => void;
  onCloseShift?: () => void;
  className?: string;
}

export function CashierShiftCard({
  openedAt = "07:58",
  openingFloatMinor = 20000,
  salesMinor = 184250,
  transactionsCount = 47,
  heldCartsCount = 1,
  receiptSeries = "OSU-T02-004817",
  onBackToTill,
  onCloseShift,
  className,
}: CashierShiftCardProps) {
  const { format: formatPrice } = useBusinessCurrency();
  return (
    <div className={cn("grid grid-cols-1 gap-6 lg:grid-cols-3", className)}>
      <div className="flex flex-col justify-between rounded-[1.25rem] border-0 bg-card p-6 lg:col-span-2">
        <div>
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-xl font-semibold text-(--lp-ink)">My current shift</h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-semibold text-mint-ink">
              <span className="size-2 rounded-full bg-mint-ink" aria-hidden="true" />
              Open since {openedAt}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-6">
            <div className="rounded-[1rem] bg-(--lp-surface) p-3.5">
              <div className="text-[0.6875rem] font-semibold text-(--lp-muted)">Opening float</div>
              <div className="mt-1 font-display text-lg font-semibold text-(--lp-ink)">
                {formatPrice(openingFloatMinor)}
              </div>
            </div>

            <div className="rounded-[1rem] bg-(--lp-surface) p-3.5">
              <div className="text-[0.6875rem] font-semibold text-(--lp-muted)">Sales</div>
              <div className="mt-1 font-display text-lg font-semibold text-(--lp-ink)">
                {formatPrice(salesMinor)}
              </div>
            </div>

            <div className="rounded-[1rem] bg-(--lp-surface) p-3.5">
              <div className="text-[0.6875rem] font-semibold text-(--lp-muted)">Transactions</div>
              <div className="mt-1 font-display text-lg font-semibold text-(--lp-ink)">
                {transactionsCount}
              </div>
            </div>

            <div className="rounded-[1rem] bg-(--lp-surface) p-3.5">
              <div className="text-[0.6875rem] font-semibold text-(--lp-muted)">Held carts</div>
              <div className="mt-1 font-display text-lg font-semibold text-(--lp-ink)">
                {heldCartsCount}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {onBackToTill && (
            <button
              type="button"
              onClick={onBackToTill}
              className="inline-flex items-center gap-2 rounded-[1rem] border-1.5 border-charcoal bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:translate-x-[-1px] hover:translate-y-[-1px] transition"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              Back to till
            </button>
          )}

          {onCloseShift && (
            <button
              type="button"
              onClick={onCloseShift}
              className="inline-flex items-center gap-2 rounded-[1rem] border-0 bg-card px-5 py-2.5 text-sm font-semibold text-(--lp-ink) hover:bg-(--lp-surface) transition"
            >
              Close shift &amp; cash up
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Receipt Series card */}
      <div className="flex flex-col justify-between rounded-[1.25rem] border-0 bg-card p-6">
        <div>
          <h3 className="font-display text-lg font-semibold text-(--lp-ink) mb-2">Receipt series</h3>
          <p className="text-xs text-(--lp-muted) mb-4">
            This terminal issues sequential receipts from its own series.
          </p>
          <div className="rounded-[1rem] border-0 bg-(--lp-surface) p-4 text-center font-mono text-xl font-semibold text-(--lp-ink)">
            {receiptSeries}
          </div>
        </div>

        <p className="mt-4 text-[0.6875rem] text-(--lp-muted)">
          Voided receipts keep their number. Missing sequence numbers raise an audit warning at sync.
        </p>
      </div>
    </div>
  );
}
