import {
  CircleCheck,
  LogOut,
  Printer,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import { Eyebrow, NoticeBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import type { ICashMovement, IShift, IShiftSummary, TTenderMethod } from "@/interface";
import { type TVariance, cashMovementTotals, classifyVariance } from "@/lib";
import { cn, formatDateTime, formatTime } from "@/lib/utils";

import { TENDER_LABELS } from "./shift-summary-labels";
import { ShiftSummarySlip, type TSlipWidth } from "./shift-summary-slip";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface ShiftSummaryProps {
  shift: IShift;
  summary: IShiftSummary;
  businessName: string;
  branchName: string;
  terminalName: string;
  cashierName: string;
  slipWidth: TSlipWidth;
  onSlipWidthChange: (width: TSlipWidth) => void;
  onPrint: () => void;
  onEndShift: () => void;
  ending: boolean;
  error?: string | null;
  // The shift's cash movements; the summary's own totals win when the server sends them.
  movements?: ICashMovement[];
}

const TENDER_ORDER: TTenderMethod[] = ["cash", "momo", "card"];

const VARIANCE_STYLES: Record<
  TVariance,
  { card: string; icon: React.ReactNode }
> = {
  balanced: { card: "bg-(--lp-green) text-(--lp-green-ink)", icon: <CircleCheck /> },
  over: { card: "bg-(--lp-black) text-(--lp-black-ink)", icon: <TrendingUp /> },
  short: { card: "bg-(--lp-ember) text-(--lp-ember-ink)", icon: <TrendingDown /> },
};

function varianceHeadline(
  variance: TVariance,
  differenceMinor: number,
  formatPrice: (minor: number) => string,
): string {
  if (variance === "balanced") return "Balanced";
  const amount = formatPrice(Math.abs(differenceMinor));
  return variance === "over" ? `Over by ${amount}` : `Short by ${amount}`;
}

function varianceDetail(variance: TVariance): string {
  if (variance === "balanced")
    return "The drawer matches what the till expected. Nice work.";
  if (variance === "over")
    return "There's more cash than expected. It's logged on the shift for your manager to review.";
  return "There's less cash than expected. It's logged on the shift for your manager to review.";
}

function Row({
  label,
  value,
  strong,
  muted,
}: {
  label: string;
  value: string;
  strong?: boolean;
  muted?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-3 rounded-[0.75rem] px-3 py-2.5",
        strong && "bg-(--lp-bg)",
        strong && "font-semibold",
      )}
    >
      <dt className={cn(muted ? "text-(--lp-muted)" : "text-(--lp-ink)")}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

const CARD_CLASS =
  "rounded-[1.25rem] bg-(--lp-surface) p-5 sm:p-6";

/**
 * C5: the shift's reconciliation once the blind count is in — counted against expected, the
 * variance, takings by tender, refunds and receipts — with the thermal slip and "End shift".
 */
export function ShiftSummary({
  shift,
  summary,
  movements = [],
  businessName,
  branchName,
  terminalName,
  cashierName,
  slipWidth,
  onPrint,
  onEndShift,
  ending,
  error,
}: ShiftSummaryProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const variance = classifyVariance(summary.cash_difference_minor);
  const style = VARIANCE_STYLES[variance];
  const tenders = TENDER_ORDER.map(
    (method) =>
      summary.tenders.find((tender) => tender.method === method) ?? {
        method,
        amount_minor: 0,
        count: 0,
      },
  );

  return (
    <>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6 sm:py-8 lg:gap-6 print:hidden">
        <div className="flex flex-col gap-2">
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">
            Your cash-up is in
          </h1>
        </div>

        <section
          aria-label="Cash variance"
          className={cn(
            "flex flex-col gap-4 rounded-[1.25rem] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8",
            style.card,
          )}
          data-variance={variance}
        >
          <div className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-(--lp-ink)/10 [&_svg]:size-6"
            >
              {style.icon}
            </span>
            <div>
              <p className="text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-semibold tracking-[-0.03em]">
                {varianceHeadline(
                  variance,
                  summary.cash_difference_minor,
                  formatPrice,
                )}
              </p>
              <p className="mt-1 max-w-md text-[0.9375rem]">
                {varianceDetail(variance)}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:min-w-80">
            <div className="rounded-[1rem] bg-(--lp-ink)/10 px-4 py-3">
              <dt className="text-sm opacity-75">
                Expected
              </dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {formatPrice(summary.expected_cash_minor)}
              </dd>
            </div>
            <div className="rounded-[1rem] bg-(--lp-ink)/10 px-4 py-3">
              <dt className="text-sm opacity-75">
                Counted
              </dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {formatPrice(summary.counted_cash_minor)}
              </dd>
            </div>
          </dl>
        </section>

        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <section aria-labelledby="cash-reconciliation" className={CARD_CLASS}>
            <h2
              id="cash-reconciliation"
              className="text-2xl font-semibold tracking-tight"
            >
              Cash in the drawer
            </h2>
            <dl className="mt-2 flex flex-col gap-0.5 text-[1rem]">
              <Row
                label="Opening float"
                value={formatPrice(shift.opening_cash_minor)}
                muted
              />
              <Row
                label="Cash sales"
                value={`+ ${formatPrice(summary.cash_sales_minor)}`}
                muted
              />
              <Row
                label="Cash refunds"
                value={`− ${formatPrice(summary.cash_refunds_minor)}`}
                muted
              />
              {(() => {
                const totals = cashMovementTotals(movements);
                const payIns = summary.pay_ins_minor ?? totals.payInsMinor;
                const payouts = summary.payouts_minor ?? totals.payoutsMinor;
                const drops = summary.drops_minor ?? totals.dropsMinor;
                return (
                  <>
                    {payIns > 0 && <Row label="Pay-ins" value={`+ ${formatPrice(payIns)}`} muted />}
                    {payouts > 0 && <Row label="Payouts" value={`− ${formatPrice(payouts)}`} muted />}
                    {drops > 0 && <Row label="Drops" value={`− ${formatPrice(drops)}`} muted />}
                  </>
                );
              })()}
              <Row
                label="Expected cash"
                value={formatPrice(summary.expected_cash_minor)}
                strong
              />
              <Row
                label="Counted cash"
                value={formatPrice(summary.counted_cash_minor)}
                strong
              />
              <Row
                label="Variance"
                value={formatPrice(summary.cash_difference_minor)}
                strong
              />
            </dl>
          </section>

          <section aria-labelledby="sales-by-tender" className={CARD_CLASS}>
            <h2
              id="sales-by-tender"
              className="text-2xl font-semibold tracking-tight"
            >
              Sales by tender
            </h2>
            <dl className="mt-2 flex flex-col gap-0.5 text-[1rem]">
              {tenders.map((tender) => (
                <Row
                  key={tender.method}
                  label={`${TENDER_LABELS[tender.method]} · ${tender.count} ${tender.count === 1 ? "sale" : "sales"}`}
                  value={formatPrice(tender.amount_minor)}
                  muted
                />
              ))}
              <Row
                label="Gross sales"
                value={formatPrice(summary.gross_sales_minor)}
                strong
              />
              <Row
                label={`Refunds · ${summary.refunds_count}`}
                value={formatPrice(summary.refunds_minor)}
                muted
              />
              <Row
                label="Receipts issued"
                value={String(summary.receipts_count)}
                strong
              />
            </dl>
          </section>
        </div>

        <section aria-labelledby="shift-times" className={CARD_CLASS}>
          <h2
            id="shift-times"
            className="text-2xl font-semibold tracking-tight"
          >
            Shift
          </h2>
          <dl className="mt-2 grid gap-x-6 text-[0.9375rem] sm:grid-cols-2 lg:grid-cols-4">
            <Row label="Opened" value={formatTime(shift.opened_at)} muted />
            <Row label="Counted" value={formatTime(summary.counted_at)} muted />
            <Row label="Terminal" value={terminalName} muted />
            <Row label="Branch" value={branchName} muted />
          </dl>
          <p className="mt-1 text-sm text-(--lp-muted)">
            {formatDateTime(shift.opened_at)} to{" "}
            {formatDateTime(summary.counted_at)}
          </p>
          {summary.note && (
            <p className="mt-3 rounded-[1rem] bg-(--lp-surface) px-4 py-3 text-sm">
              <span className="font-semibold">Your note: </span>
              {summary.note}
            </p>
          )}
        </section>

        {error && <NoticeBanner live>{error}</NoticeBanner>}

        <div className="flex flex-col gap-3 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              variant="outline"
              className="h-12 px-5 text-base sm:w-auto"
              icon={<Printer aria-hidden="true" />}
              onClick={onPrint}
            >
              Print summary slip
            </Button>
          </div>
          <Button
            variant="dark"
            className="h-12 px-6 text-base sm:w-auto"
            icon={<LogOut aria-hidden="true" />}
            pending={ending}
            onClick={onEndShift}
          >
            End shift &amp; sign out
          </Button>
        </div>
      </div>

      <section
        aria-label="Z-report preview"
        className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6 print:hidden"
      >
        <h2 className="mb-3 text-base font-medium text-(--lp-muted)">
          Z-report preview
        </h2>
        <ShiftSummarySlip
          shift={shift}
          summary={summary}
          businessName={businessName}
          branchName={branchName}
          terminalName={terminalName}
          cashierName={cashierName}
          width={slipWidth}
        />
      </section>
    </>
  );
}
