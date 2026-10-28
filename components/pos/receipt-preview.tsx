"use client";

import {
  ThermalPaper,
  ThermalPrint,
  ThermalSalesReceipt,
  ThermalStyles,
} from "@/components/documents";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { useReceiptThermalQuery } from "@/hooks/use-pos-sell";
import { useBranchesQuery, useCurrentMembership } from "@/hooks/use-tenancy";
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
 * The receipt, drawn from the backend's own thermal template data so the preview, the printout and
 * the PDF match. A sale still waiting to sync has no backend receipt yet, so it is drawn from the
 * sale itself. Printing uses the slip's own height, not a full page.
 */
export function ReceiptPreview({
  sale,
  pendingSync,
  showPrintPortal = true,
  className,
}: ReceiptPreviewProps) {
  const { formatAmount, currency } = useBusinessCurrency();
  const backendReceiptId = pendingSync ? null : sale.receipt_id || sale.order_id || null;
  const backendReceipt = useReceiptThermalQuery(backendReceiptId);
  const { membership } = useCurrentMembership();
  const branches = useBranchesQuery(membership?.id ?? "");
  const branch = branches.data?.find((candidate) => candidate.name === sale.branch_name);
  const data =
    backendReceipt.data ??
    saleToThermalReceipt(sale, { formatAmount, currency: currency ?? "" }, {
      address: [branch?.address_line1, branch?.address_line2, branch?.city].filter(Boolean).join(", ") || null,
      phone: branch?.phone ?? membership?.phone ?? null,
    });

  if (backendReceiptId && backendReceipt.isPending) {
    return (
      <ThermalPaper id={RECEIPT_PRINT_ID} className={cn("min-h-80 animate-pulse", className)}>
        <span className="sr-only">Loading receipt</span>
      </ThermalPaper>
    );
  }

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
