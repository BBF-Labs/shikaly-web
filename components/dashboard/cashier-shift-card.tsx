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
      <div className="flex flex-col justify-between rounded-[1.25rem] border border-stone/20 bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)] lg:col-span-2">
        <div>
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-xl font-bold text-charcoal">My current shift</h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-mint-ink">
              <span className="size-2 rounded-full bg-mint-ink" aria-hidden="true" />
              Open since {openedAt}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-6">
            <div className="rounded-xl bg-sand p-3.5">
              <div className="text-[0.6875rem] font-bold text-stone uppercase">Opening float</div>
              <div className="mt-1 font-display text-lg font-extrabold text-charcoal">
                {formatPrice(openingFloatMinor)}
              </div>
            </div>

            <div className="rounded-xl bg-sand p-3.5">
              <div className="text-[0.6875rem] font-bold text-stone uppercase">Sales</div>
              <div className="mt-1 font-display text-lg font-extrabold text-charcoal">
                {formatPrice(salesMinor)}
              </div>
            </div>

            <div className="rounded-xl bg-sand p-3.5">
              <div className="text-[0.6875rem] font-bold text-stone uppercase">Transactions</div>
              <div className="mt-1 font-display text-lg font-extrabold text-charcoal">
                {transactionsCount}
              </div>
            </div>

            <div className="rounded-xl bg-sand p-3.5">
              <div className="text-[0.6875rem] font-bold text-stone uppercase">Held carts</div>
              <div className="mt-1 font-display text-lg font-extrabold text-charcoal">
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
              className="inline-flex items-center gap-2 rounded-xl border-1.5 border-charcoal bg-forest px-5 py-2.5 text-sm font-bold text-white shadow-[2px_2px_0_var(--color-charcoal,#10251b)] hover:translate-x-[-1px] hover:translate-y-[-1px] transition"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              Back to till
            </button>
          )}

          {onCloseShift && (
            <button
              type="button"
              onClick={onCloseShift}
              className="inline-flex items-center gap-2 rounded-xl border border-stone/30 bg-white px-5 py-2.5 text-sm font-bold text-charcoal hover:bg-sand transition"
            >
              Close shift &amp; cash up
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Receipt Series card */}
      <div className="flex flex-col justify-between rounded-[1.25rem] border border-stone/20 bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)]">
        <div>
          <h3 className="font-display text-lg font-bold text-charcoal mb-2">Receipt series</h3>
          <p className="text-xs text-stone mb-4">
            This terminal issues sequential receipts from its own series.
          </p>
          <div className="rounded-xl border border-stone/20 bg-sand p-4 text-center font-mono text-xl font-bold text-charcoal tracking-wide">
            {receiptSeries}
          </div>
        </div>

        <p className="mt-4 text-[0.6875rem] text-stone">
          Voided receipts keep their number. Missing sequence numbers raise an audit warning at sync.
        </p>
      </div>
    </div>
  );
}
