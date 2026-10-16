import { Clock, ShieldAlert } from "lucide-react";

import { KpiCard } from "@/components/ui/kpi-card";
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
      <KpiCard
        title="Total revenue"
        value={formatGHS(revenueMinor)}
        trendPct={revenueChangePct}
        trendLabel="vs previous"
        variant="forest"
      />

      {/* 2. Transactions */}
      <KpiCard
        title="Transactions"
        value={transactions.toLocaleString()}
        trendPct={transactionsChangePct}
        trendLabel="vs previous"
      />

      {/* 3. Average basket */}
      <KpiCard
        title="Average basket"
        value={formatGHS(averageBasketMinor)}
        trendPct={basketChangePct}
        trendLabel="vs previous"
      />

      {/* 4. Next Paystack payout (Owner) OR Open shifts (Manager) */}
      {isOwner ? (
        <KpiCard
          title="Next Paystack payout"
          value={formatGHS(nextPayoutMinor)}
          subtext={nextPayoutDate}
          icon={Clock}
        />
      ) : (
        <KpiCard
          title="Open shifts"
          value={openShiftsText}
          subtext={reviewRequired ? "1 shift awaiting review" : undefined}
          icon={reviewRequired ? ShieldAlert : undefined}
        />
      )}
    </div>
  );
}
