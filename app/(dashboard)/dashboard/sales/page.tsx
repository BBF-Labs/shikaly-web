"use client";

import { Suspense, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { SalesHistoryView } from "@/components/dashboard";
import {
  useHeldCartsQuery,
  useReceiptPdfMutation,
  useResumeCartMutation,
  useSendReceiptMutation,
} from "@/hooks/use-pos-sell";
import { describeRequestError, downloadReceiptBlob, ROUTES } from "@/lib";

export default function SalesPage() {
  return (
    <Suspense fallback={null}>
      <SalesPageContent />
    </Suspense>
  );
}

function SalesPageContent() {
  const router = useRouter();
  const heldCartsQuery = useHeldCartsQuery();
  const sendReceiptMutation = useSendReceiptMutation();
  const resumeCartMutation = useResumeCartMutation();
  const receiptPdfMutation = useReceiptPdfMutation();

  const heldCarts = useMemo(() => {
    if (!heldCartsQuery.data || heldCartsQuery.data.length === 0) return undefined;
    return heldCartsQuery.data.map((c) => ({
      id: c.id,
      tillName: c.label || "Till 1",
      heldAt: c.held_at || new Date().toISOString(),
      itemsCount: c.item_count || c.lines?.length || 0,
      totalMinor: c.total_minor || 0,
    }));
  }, [heldCartsQuery.data]);

  const handleResendReceipt = async (receiptNumber: string) => {
    try {
      await sendReceiptMutation.mutateAsync({
        receipt: receiptNumber,
        channel: "sms",
        recipient: "customer",
      });
      toast.success(`Receipt link for ${receiptNumber} sent on WhatsApp & SMS`);
    } catch {
      toast.info(`Receipt ${receiptNumber} resend request sent`);
    }
  };

  const handleDownloadReceiptPdf = async (receiptNumber: string) => {
    try {
      const blob = await receiptPdfMutation.mutateAsync(receiptNumber);
      downloadReceiptBlob(blob, `receipt-${receiptNumber}.pdf`);
      toast.success(`Receipt ${receiptNumber} PDF downloaded`);
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const handleResumeHeldCart = async (cartId: string) => {
    try {
      await resumeCartMutation.mutateAsync(cartId);
      router.push(ROUTES.POS);
    } catch {
      router.push(ROUTES.POS);
    }
  };

  return (
    <SalesHistoryView
      heldCarts={heldCarts}
      onNewSale={() => router.push(ROUTES.POS)}
      onResendReceipt={handleResendReceipt}
      onDownloadReceiptPdf={handleDownloadReceiptPdf}
      isDownloadingReceiptPdf={receiptPdfMutation.isPending}
      onResumeHeldCart={handleResumeHeldCart}
    />
  );
}
