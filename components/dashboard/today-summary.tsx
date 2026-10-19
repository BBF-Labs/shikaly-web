import { Banknote, ReceiptText, Smartphone, TrendingUp, type LucideIcon } from "lucide-react";

import { Eyebrow } from "@/components/auth";
import { cn } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

/** Today's takings for the branch (or business) in view. Amounts in pesewas. */
export interface ITodaySummary {
  salesMinor: number;
  orders: number;
  cashMinor: number;
  momoMinor: number;
}

export interface TodaySummaryProps {
  summary: ITodaySummary;
  /** "All branches" or the branch in view. */
  scopeLabel: string;
  className?: string;
}

/** The TODAY tiles, with a friendly nudge while nothing has been sold yet. */
export function TodaySummary({ summary, scopeLabel, className }: TodaySummaryProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const tiles: { label: string; value: string; icon: LucideIcon; hint: string }[] = [
    { label: "Sales", value: formatPrice(summary.salesMinor), icon: TrendingUp, hint: "Total takings" },
    { label: "Orders", value: String(summary.orders), icon: ReceiptText, hint: "Receipts issued" },
    { label: "Cash", value: formatPrice(summary.cashMinor), icon: Banknote, hint: "In the drawer" },
    { label: "MoMo", value: formatPrice(summary.momoMinor), icon: Smartphone, hint: "Confirmed manually" },
  ];
  const empty = summary.orders === 0;

  return (
    <section
      aria-labelledby="today-title"
      className={cn(
        "rounded-[1.75rem] bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-7",
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Eyebrow className="text-ember">Today</Eyebrow>
          <h2 id="today-title" className="mt-1.5 font-display text-xl font-extrabold tracking-tight sm:text-2xl">
            How the day is going
          </h2>
        </div>
        <p className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-stone">{scopeLabel}</p>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, hint }) => (
          <div key={label} className="flex min-w-0 flex-col gap-2 rounded-2xl bg-sand p-3.5 sm:p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold text-stone">
              <Icon className="size-3.5 shrink-0 text-ember" aria-hidden="true" />
              {label}
            </dt>
            <dd className="truncate font-display text-lg font-extrabold tracking-tight tabular-nums sm:text-xl">
              {value}
            </dd>
            <dd className="text-[0.6875rem] text-stone">{hint}</dd>
          </div>
        ))}
      </dl>

      {empty && (
        <p className="mt-4 rounded-2xl bg-mint/60 px-4 py-3 text-sm text-mint-ink">
          <span className="font-semibold">No sales yet today.</span> Your first sale shows up here the
          moment it&apos;s rung up, cash or MoMo.
        </p>
      )}
    </section>
  );
}
