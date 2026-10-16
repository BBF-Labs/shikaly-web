import { ArrowDownRight, ArrowUpRight, Clock, ShieldAlert } from "lucide-react";

import type { TMembershipRole } from "@/interface";
import { cn, formatGHS } from "@/lib/utils";

export interface KpiCardsProps {
  revenueMinor: number;
  revenueChangePct: number;
  transactions: number;
  transactionsChangePct: number;
  averageBasketMinor: number;
  basketChangePct: number;
  role: TMembershipRole;
  nextPayoutMinor?: number;
  nextPayoutDate?: string;
  openShiftsText?: string;
  reviewRequired?: boolean;
  className?: string;
}

export function KpiCards({
  revenueMinor,
  revenueChangePct,
  transactions,
  transactionsChangePct,
  averageBasketMinor,
  basketChangePct,
  role,
  nextPayoutMinor = 480000,
  nextPayoutDate = "Tomorrow · GCB ••4410",
  openShiftsText = "2 / 3",
  reviewRequired = true,
  className,
}: KpiCardsProps) {
  const isOwner = role === "owner" || role === "business_administrator";

  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {/* 1. Total revenue (Dark accent card with ring decoration) */}
      <div className="relative isolate overflow-hidden rounded-[1.25rem] bg-forest p-5 text-white shadow-[3px_3px_0_var(--color-charcoal,#10251b)]">
        {/* Decorative accent ring */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full border-2 border-ember opacity-80"
        />
        <div className="text-xs font-semibold tracking-wide text-forest-muted uppercase">Total revenue</div>
        <div className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          {formatGHS(revenueMinor)}
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold",
              revenueChangePct >= 0 ? "bg-mint text-mint-ink" : "bg-red-100 text-red-700",
            )}
          >
            {revenueChangePct >= 0 ? (
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="size-3.5" aria-hidden="true" />
            )}
            {Math.abs(revenueChangePct)}%
          </span>
          <span className="text-[0.6875rem] text-forest-muted">vs previous</span>
        </div>
      </div>

      {/* 2. Transactions */}
      <div className="flex flex-col justify-between rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)]">
        <div>
          <div className="text-xs font-semibold tracking-wide text-stone uppercase">Transactions</div>
          <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl">
            {transactions.toLocaleString()}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold",
              transactionsChangePct >= 0 ? "bg-mint text-mint-ink" : "bg-red-100 text-red-700",
            )}
          >
            {transactionsChangePct >= 0 ? (
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="size-3.5" aria-hidden="true" />
            )}
            {Math.abs(transactionsChangePct)}%
          </span>
          <span className="text-[0.6875rem] text-stone">vs previous</span>
        </div>
      </div>

      {/* 3. Average basket */}
      <div className="flex flex-col justify-between rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)]">
        <div>
          <div className="text-xs font-semibold tracking-wide text-stone uppercase">Average basket</div>
          <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl">
            {formatGHS(averageBasketMinor)}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold",
              basketChangePct >= 0 ? "bg-mint text-mint-ink" : "bg-red-100 text-red-700",
            )}
          >
            {basketChangePct >= 0 ? (
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="size-3.5" aria-hidden="true" />
            )}
            {Math.abs(basketChangePct)}%
          </span>
          <span className="text-[0.6875rem] text-stone">vs previous</span>
        </div>
      </div>

      {/* 4. Next Paystack payout (Owner) OR Open shifts (Manager) */}
      <div className="flex flex-col justify-between rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)]">
        {isOwner ? (
          <>
            <div>
              <div className="text-xs font-semibold tracking-wide text-stone uppercase">Next Paystack payout</div>
              <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl">
                {formatGHS(nextPayoutMinor)}
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-stone">
              <Clock className="size-3.5 text-stone" aria-hidden="true" />
              <span>{nextPayoutDate}</span>
            </div>
          </>
        ) : (
          <>
            <div>
              <div className="text-xs font-semibold tracking-wide text-stone uppercase">Open shifts</div>
              <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl">
                {openShiftsText}
              </div>
            </div>
            {reviewRequired && (
              <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <ShieldAlert className="size-3.5 text-amber-600" aria-hidden="true" />
                <span>1 shift awaiting review</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
