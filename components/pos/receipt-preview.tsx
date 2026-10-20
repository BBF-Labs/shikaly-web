"use client";

import {
  ThermalPaper,
  ThermalPrint,
  ThermalSalesReceipt,
  ThermalStyles,
} from "@/components/documents";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { useReceiptThermalQuery } from "@/hooks/use-pos-sell";
import type { IPosSale } from "@/interface";
import { saleToThermalReceipt } from "@/lib";
import { cn } from "@/lib/utils";

export const RECEIPT_PRINT_ID = "sell-receipt";
export const RECEIPT_PRINT_ROOT_CLASS = "shk-receipt-print";
export const RECEIPT_SLIP_CLASS = "shk-receipt-slip";

export interface ReceiptPreviewProps {
  sale: IPosSale;
  pendingSync?: boolean;
  paperWidth?: 80 | 58;
  showPrintPortal?: boolean;
  className?: string;
}

/**
 * The receipt, drawn by the same layout and styles as the backend's thermal sales receipt so the
 * preview, the printout and the PDF match. Printing uses the slip's own height, not a full page.
 */
export function ReceiptPreview({
  sale,
  pendingSync,
  showPrintPortal = true,
  className,
}: ReceiptPreviewProps) {
  const { formatAmount, currency } = useBusinessCurrency();
  const data = saleToThermalReceipt(
    sale,
    { formatAmount, currency: currency ?? "" },
    pendingSync,
  );

  return (
    <>
      <ThermalStyles />
      <ThermalPaper id={RECEIPT_PRINT_ID} className={cn(className)}>
        <ThermalSalesReceipt data={data} />
      </ThermalPaper>

      <ThermalPrint
        rootClass={RECEIPT_PRINT_ROOT_CLASS}
        slipClass={RECEIPT_SLIP_CLASS}
        enabled={showPrintPortal}
      >
        <ThermalStyles />
        <ThermalSalesReceipt data={data} />
      </ThermalPrint>
    </>
  );
}
