"use client";

import { useEffect, useMemo } from "react";

import {
  ThermalPaper,
  ThermalPrint,
  ThermalSalesReceipt,
  ThermalStyles,
} from "@/components/documents";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { useReceiptPdfPreviewQuery } from "@/hooks/use-pos-sell";
import { useBranchesQuery, useCurrentMembership } from "@/hooks/use-tenancy";
import { useTillPaperWidth } from "@/hooks/use-till-paper-width";
import type { IPosSale } from "@/interface";
import { saleToThermalReceipt } from "@/lib";
import { cn } from "@/lib/utils";

export const RECEIPT_PRINT_ID = "sell-receipt";
export const RECEIPT_PRINT_ROOT_CLASS = "shk-receipt-print";
export const RECEIPT_SLIP_CLASS = "shk-receipt-slip";

export interface ReceiptPreviewProps {
  sale: IPosSale;
  pendingSync?: boolean;
  showPrintPortal?: boolean;
  className?: string;
}

/**
 * Online, the receipt is the backend's own PDF, waited for while the backend produces it, so the
 * preview and the printout are exactly that file. A sale still waiting to sync (or one whose PDF
 * cannot be fetched) is drawn from the sale with the same template markup and styles.
 */
export function ReceiptPreview({
  sale,
  pendingSync,
  showPrintPortal = true,
  className,
}: ReceiptPreviewProps) {
  const { formatAmount, currency } = useBusinessCurrency();
  const paperWidthMm = useTillPaperWidth();
  const backendReceiptId = pendingSync ? null : sale.receipt_number || sale.id || null;
  const pdf = useReceiptPdfPreviewQuery(backendReceiptId);
  const pdfUrl = useMemo(() => (pdf.data ? URL.createObjectURL(pdf.data) : null), [pdf.data]);
  useEffect(
    () => () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    },
    [pdfUrl],
  );

  const { membership } = useCurrentMembership();
  const branches = useBranchesQuery(membership?.id ?? "");
  const branch = branches.data?.find((candidate) => candidate.name === sale.branch_name);
  const data = saleToThermalReceipt(sale, { formatAmount, currency: currency ?? "" }, {
    address: [membership?.city, membership?.region].filter(Boolean).join(", ") || null,
    phone: membership?.phone ?? null,
    tin: membership?.tin ?? null,
    default_return_window_days: membership?.default_return_window_days ?? null,
  }, {
    address: [branch?.address_line1, branch?.address_line2, branch?.city, branch?.region].filter(Boolean).join(", ") || null,
    phone: branch?.phone ?? null,
    receiptFooter: branch?.receipt_footer_text ?? null,
  });
  const printPortal = (
    <ThermalPrint
      rootClass={RECEIPT_PRINT_ROOT_CLASS}
      slipClass={RECEIPT_SLIP_CLASS}
      enabled={showPrintPortal}
      paperWidthMm={paperWidthMm}
    >
      <ThermalStyles paperWidthMm={paperWidthMm} />
      <ThermalSalesReceipt data={data} paperWidthMm={paperWidthMm} />
    </ThermalPrint>
  );

  if (backendReceiptId && pdf.isPending) {
    return (
      <>
        <div
          id={RECEIPT_PRINT_ID}
          role="status"
          style={{ width: `${paperWidthMm}mm` }}
          className={cn(
            "flex h-80 max-w-full items-center justify-center rounded-[1rem] bg-white text-sm font-medium text-black/60",
            className,
          )}
        >
          Preparing receipt…
        </div>
        {printPortal}
      </>
    );
  }

  if (pdfUrl) {
    return (
      <>
        <iframe
          id={RECEIPT_PRINT_ID}
          title="Receipt"
          src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
          style={{ width: `${paperWidthMm}mm` }}
          className={cn("h-[70vh] max-w-full rounded-[1rem] border-0 bg-white", className)}
        />
        {printPortal}
      </>
    );
  }

  return (
    <>
      <ThermalStyles paperWidthMm={paperWidthMm} />
      <ThermalPaper id={RECEIPT_PRINT_ID} className={cn(className)} paperWidthMm={paperWidthMm}>
        <ThermalSalesReceipt data={data} paperWidthMm={paperWidthMm} />
      </ThermalPaper>

      {printPortal}
    </>
  );
}
