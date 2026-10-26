import { Clock, ShieldAlert } from "lucide-react";

import { KpiCard } from "@/components/ui/kpi-card";
import type { IAuthority, TMembershipRole } from "@/interface";
import { isBusinessAdmin } from "@/lib";
import { cn } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface KpiCardsProps {
  revenueMinor: number;
  revenueChangePct: number;
  transactions: number;
  transactionsChangePct: number;
  averageBasketMinor: number;
  basketChangePct: number;
  role: TMembershipRole;
  authorities?: IAuthority[];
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
  authorities,
  nextPayoutMinor = 0,
  nextPayoutDate,
  openShiftsText = "0 / 0",
  reviewRequired = false,
  className,
}: KpiCardsProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const isOwner =
    authorities && authorities.length > 0
      ? isBusinessAdmin(authorities)
      : (role === "owner" || role === "business_administrator");

  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {/* 1. Total revenue (Dark accent card with ring decoration) */}
      <KpiCard
        title="Total revenue"
        value={formatPrice(revenueMinor)}
        trendPct={revenueChangePct}
        trendLabel="vs previous"
        tone="ember"
      />

      {/* 2. Transactions */}
      <KpiCard
        title="Transactions"
        tone="green"
        value={transactions.toLocaleString()}
        trendPct={transactionsChangePct}
        trendLabel="vs previous"
      />

      {/* 3. Average basket */}
      <KpiCard
        title="Average basket"
        tone="mint"
        value={formatPrice(averageBasketMinor)}
        trendPct={basketChangePct}
        trendLabel="vs previous"
      />

      {/* 4. Next Paystack payout (Owner) OR Open shifts (Manager) */}
      {isOwner ? (
        <KpiCard
          title="Next Paystack payout"
          value={formatPrice(nextPayoutMinor)}
          subtext={nextPayoutDate ?? (nextPayoutMinor > 0 ? "Automated overnight settlement" : "No payout scheduled")}
          icon={Clock}
        />
      ) : (
        <KpiCard
          title="Open shifts"
          value={openShiftsText}
          subtext={reviewRequired ? "Shift variance awaiting review" : "All tills reconciled"}
          icon={reviewRequired ? ShieldAlert : undefined}
        />
      )}
    </div>
  );
}
