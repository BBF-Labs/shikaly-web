import type { IShift, IShiftSummary, TTenderMethod } from "@/interface";
import { classifyVariance, denominationLabel } from "@/lib";
import { formatDateTime, formatGHS } from "@/lib/utils";

import { TENDER_LABELS, VARIANCE_SLIP_LABELS } from "./shift-summary-labels";

/** Thermal roll widths the slip can be printed on, in millimetres. */
export type TSlipWidth = 80 | 58;

export interface ShiftSummarySlipProps {
  shift: IShift;
  summary: IShiftSummary;
  businessName: string;
  branchName: string;
  terminalName: string;
  cashierName: string;
  width: TSlipWidth;
}

const TENDER_ORDER: TTenderMethod[] = ["cash", "momo", "card"];

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between gap-2 font-bold" : "flex justify-between gap-2"}>
      <span className="min-w-0">{label}</span>
      <span className="shrink-0 tabular-nums">{value}</span>
    </div>
  );
}

function Rule() {
  return <div aria-hidden="true" className="my-1.5 border-t border-dashed border-black" />;
}

/**
 * The thermal shift summary slip (C5). Hidden on screen; when printed it's the only thing on the
 * page, monospace, sized to an 80 mm or 58 mm roll with no margins.
 */
export function ShiftSummarySlip({
  shift,
  summary,
  businessName,
  branchName,
  terminalName,
  cashierName,
  width,
}: ShiftSummarySlipProps) {
  const variance = classifyVariance(summary.cash_difference_minor);
  const tenders = TENDER_ORDER.map(
    (method) => summary.tenders.find((tender) => tender.method === method) ?? { method, amount_minor: 0, count: 0 },
  );

  return (
    <div className="hidden print:block" data-testid="shift-summary-slip">
      {/* The page size has to follow the chosen roll, so it's set here rather than in globals.css. */}
      <style>{`@media print { @page { size: ${width}mm auto; margin: 0; } html, body { background: #fff !important; } }`}</style>
      <div
        className="mx-auto bg-white p-[3mm] font-mono text-black"
        style={{ width: `${width}mm`, fontSize: width === 58 ? "9pt" : "10pt", lineHeight: 1.35 }}
      >
        <div className="text-center">
          <p className="font-bold uppercase">{businessName}</p>
          <p>{branchName}</p>
          <p>SHIFT SUMMARY</p>
        </div>
        <Rule />
        <Line label="Terminal" value={terminalName} />
        <Line label="Cashier" value={cashierName} />
        <Line label="Shift" value={shift.id.slice(0, 8).toUpperCase()} />
        <Line label="Opened" value={formatDateTime(shift.opened_at)} />
        <Line label="Counted" value={formatDateTime(summary.counted_at)} />
        <Rule />
        <Line label="Opening float" value={formatGHS(shift.opening_cash_minor)} />
        <Line label="+ Cash sales" value={formatGHS(summary.cash_sales_minor)} />
        <Line label="- Cash refunds" value={formatGHS(summary.cash_refunds_minor)} />
        <Line label="Expected cash" value={formatGHS(summary.expected_cash_minor)} strong />
        <Line label="Counted cash" value={formatGHS(summary.counted_cash_minor)} strong />
        <Line
          label={`Variance (${VARIANCE_SLIP_LABELS[variance]})`}
          value={formatGHS(summary.cash_difference_minor)}
          strong
        />
        <Rule />
        <p className="font-bold">SALES BY TENDER</p>
        {tenders.map((tender) => (
          <Line
            key={tender.method}
            label={`${TENDER_LABELS[tender.method]} (${tender.count})`}
            value={formatGHS(tender.amount_minor)}
          />
        ))}
        <Line label="Gross sales" value={formatGHS(summary.gross_sales_minor)} strong />
        <Line label={`Refunds (${summary.refunds_count})`} value={formatGHS(summary.refunds_minor)} />
        <Line label="Receipts" value={String(summary.receipts_count)} />
        {summary.denominations.length > 0 && (
          <>
            <Rule />
            <p className="font-bold">CASH COUNT</p>
            {summary.denominations.map((line) => (
              <Line
                key={line.denomination}
                label={`${denominationLabel(line.value_minor)} ${line.kind} x ${line.quantity}`}
                value={formatGHS(line.value_minor * line.quantity)}
              />
            ))}
          </>
        )}
        {summary.note && (
          <>
            <Rule />
            <p className="font-bold">NOTE</p>
            <p className="wrap-break-word">{summary.note}</p>
          </>
        )}
        <Rule />
        <p className="mt-4">Cashier sign: ____________</p>
        <p className="mt-4">Manager sign: ____________</p>
        <p className="mt-3 text-center">Powered by Shikaly</p>
      </div>
    </div>
  );
}
