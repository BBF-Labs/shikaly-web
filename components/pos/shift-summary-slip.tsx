"use client";

import { createPortal } from "react-dom";

import { useIsHydrated } from "@/hooks/use-is-hydrated";
import type { IShift, IShiftSummary, TTenderMethod } from "@/interface";
import { classifyVariance, denominationLabel } from "@/lib";
import { formatDateTime, formatReferenceCode } from "@/lib/utils";

import { TENDER_LABELS, VARIANCE_SLIP_LABELS } from "./shift-summary-labels";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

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
const SLIP_PRINT_ROOT_CLASS = "shk-shift-slip-print";
const SLIP_CONTENT_CLASS = "shk-shift-slip-content";

function slipPrintCss(widthMm: number): string {
  return `
@media screen {
  .${SLIP_PRINT_ROOT_CLASS} {
    display: none !important;
  }
}
@media print {
  @page {
    size: ${widthMm}mm auto;
    margin: 0;
  }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    min-height: 0 !important;
    height: auto !important;
    overflow: visible !important;
    width: ${widthMm}mm !important;
  }
  body > *:not(.${SLIP_PRINT_ROOT_CLASS}) {
    display: none !important;
  }
  .${SLIP_PRINT_ROOT_CLASS} {
    display: block !important;
    width: ${widthMm}mm !important;
    max-width: ${widthMm}mm !important;
    margin: 0 auto !important;
    padding: 0 !important;
    background: #ffffff !important;
  }
  .${SLIP_CONTENT_CLASS} {
    width: ${widthMm}mm !important;
    max-width: ${widthMm}mm !important;
    box-sizing: border-box !important;
    margin: 0 auto !important;
    padding: 2.5mm 3.5mm !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace !important;
    font-size: ${widthMm === 58 ? "8.5pt" : "9.5pt"} !important;
    line-height: 1.35 !important;
    color: #000000 !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .${SLIP_PRINT_ROOT_CLASS} * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}`;
}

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

export function ShiftSummarySlip({
  shift,
  summary,
  businessName,
  branchName,
  terminalName,
  cashierName,
  width,
}: ShiftSummarySlipProps) {
  const { currency, exponent, format: formatPrice } = useBusinessCurrency();
  const hydrated = useIsHydrated();
  const variance = classifyVariance(summary.cash_difference_minor);
  const tenders = TENDER_ORDER.map(
    (method) => summary.tenders.find((tender) => tender.method === method) ?? { method, amount_minor: 0, count: 0 },
  );

  const slipBody = (
    <div className={SLIP_CONTENT_CLASS}>
      <div className="text-center">
        <p className="font-bold uppercase">{businessName}</p>
        <p>{branchName}</p>
        <p>SHIFT SUMMARY</p>
      </div>
      <Rule />
      <Line label="Terminal" value={terminalName} />
      <Line label="Cashier" value={cashierName} />
      <Line label="Shift" value={formatReferenceCode(shift.id)} />
      <Line label="Opened" value={formatDateTime(shift.opened_at)} />
      <Line label="Counted" value={formatDateTime(summary.counted_at)} />
      <Rule />
      <Line label="Opening float" value={formatPrice(shift.opening_cash_minor)} />
      <Line label="+ Cash sales" value={formatPrice(summary.cash_sales_minor)} />
      <Line label="- Cash refunds" value={formatPrice(summary.cash_refunds_minor)} />
      <Line label="Expected cash" value={formatPrice(summary.expected_cash_minor)} strong />
      <Line label="Counted cash" value={formatPrice(summary.counted_cash_minor)} strong />
      <Line
        label={`Variance (${VARIANCE_SLIP_LABELS[variance]})`}
        value={formatPrice(summary.cash_difference_minor)}
        strong
      />
      <Rule />
      <p className="font-bold">SALES BY TENDER</p>
      {tenders.map((tender) => (
        <Line
          key={tender.method}
          label={`${TENDER_LABELS[tender.method]} (${tender.count})`}
          value={formatPrice(tender.amount_minor)}
        />
      ))}
      <Line label="Gross sales" value={formatPrice(summary.gross_sales_minor)} strong />
      <Line label={`Refunds (${summary.refunds_count})`} value={formatPrice(summary.refunds_minor)} />
      <Line label="Receipts" value={String(summary.receipts_count)} />
      {summary.denominations.length > 0 && (
        <>
          <Rule />
          <p className="font-bold">CASH COUNT</p>
          {summary.denominations.map((line) => (
            <Line
              key={line.denomination}
              label={`${denominationLabel(line.value_minor, currency, exponent)} ${line.kind} x ${line.quantity}`}
              value={formatPrice(line.value_minor * line.quantity)}
            />
          ))}
        </>
      )}
      {summary.note && (
        <>
          <Rule />
          <p className="font-bold">NOTE</p>
          <p className="break-words">{summary.note}</p>
        </>
      )}
      <Rule />
      <p className="mt-4">Cashier sign: ____________</p>
      <p className="mt-4">Manager sign: ____________</p>
      <p className="mt-3 text-center">Powered by Shikaly</p>
    </div>
  );

  return (
    <>
      <div className="hidden print:hidden" data-testid="shift-summary-slip">
        {slipBody}
      </div>

      {hydrated &&
        createPortal(
          <div className={SLIP_PRINT_ROOT_CLASS} aria-hidden="true">
            <style>{slipPrintCss(width)}</style>
            {slipBody}
          </div>,
          document.body,
        )}
    </>
  );
}
