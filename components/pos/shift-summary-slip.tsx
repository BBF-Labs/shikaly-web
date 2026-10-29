"use client";

import { ThermalPaper, ThermalPrint, ThermalStyles, ThermalZReport } from "@/components/documents";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import type { IShift, IShiftSummary, TPaperWidthMm } from "@/interface";
import { shiftToThermalZReport } from "@/lib";

export type TSlipWidth = TPaperWidthMm;

export interface ShiftSummarySlipProps {
  shift: IShift;
  summary: IShiftSummary;
  businessName: string;
  branchName: string;
  terminalName: string;
  cashierName: string;
  width: TSlipWidth;
}

const SLIP_PRINT_ROOT_CLASS = "shk-shift-slip-print";
const SLIP_CONTENT_CLASS = "shk-shift-slip-content";

// The shift's Z-report: a preview and a printout drawn by the same layout as the backend's z_report template.
export function ShiftSummarySlip({ shift, summary, businessName, branchName, terminalName, cashierName, width }: ShiftSummarySlipProps) {
  const { formatAmount, currency } = useBusinessCurrency();
  const data = shiftToThermalZReport(
    { shift, summary, businessName, branchName, terminalName, cashierName },
    { formatAmount, currency: currency ?? "" },
  );

  return (
    <>
      <ThermalStyles paperWidthMm={width} />
      <ThermalPaper paperWidthMm={width}>
        <ThermalZReport data={data} />
      </ThermalPaper>
      <ThermalPrint rootClass={SLIP_PRINT_ROOT_CLASS} slipClass={SLIP_CONTENT_CLASS} paperWidthMm={width}>
        <ThermalStyles paperWidthMm={width} />
        <ThermalZReport data={data} />
      </ThermalPrint>
    </>
  );
}
