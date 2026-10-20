"use client";

import { Suspense, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { type ISaleRecord, SalesHistoryView } from "@/components/dashboard";
import {
  useHeldCartsQuery,
  useOrdersQuery,
  useReceiptPdfMutation,
  useResumeCartMutation,
  useReceiptChannelsQuery,
  useSendReceiptMutation,
} from "@/hooks/use-pos-sell";
import type { TReceiptChannel } from "@/interface";
import {
  describeRequestError,
  downloadReceiptBlob,
  normalizePhone,
  ROUTES,
  whatsAppLink,
} from "@/lib";
import { formatReferenceCode } from "@/lib/utils";

export default function SalesPage() {
  return (
    <Suspense fallback={null}>
      <SalesPageContent />
    </Suspense>
  );
}

function SalesPageContent() {
  const router = useRouter();
  const ordersQuery = useOrdersQuery({ status: "all" });
  const heldCartsQuery = useHeldCartsQuery();
  const sendReceiptMutation = useSendReceiptMutation();
  const receiptChannels = useReceiptChannelsQuery();
  const resumeCartMutation = useResumeCartMutation();
  const receiptPdfMutation = useReceiptPdfMutation();

  const salesRecords = useMemo<ISaleRecord[]>(() => {
    if (!ordersQuery.data) return [];
    return ordersQuery.data.map((order) => {
      const primaryPayment = order.payments?.[0];
      const methodRaw = String(primaryPayment?.method ?? "cash").toLowerCase();
      const isVoided =
        order.status === "voided" || order.status === "cancelled";
      const method: "Cash" | "MoMo" | "Card" | "Voided" = isVoided
        ? "Voided"
        : methodRaw.includes("momo") || methodRaw.includes("mobile")
          ? "MoMo"
          : methodRaw.includes("card")
            ? "Card"
            : "Cash";

      const items = (order.lines ?? []).map((line) => ({
        name: line.name || "Item",
        qty: Number(line.quantity ?? 1),
        priceMinor: Number(line.unit_price_minor ?? 0),
      }));

      const rawDate = order.placed_at || order.created_at;
      const formattedTime = rawDate
        ? new Date(rawDate).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });

      return {
        id: order.id,
        receiptNumber:
          order.receipt_number ||
          order.order_number ||
          formatReferenceCode(order.id),
        time: formattedTime,
        cashier: order.cashier_name || "Cashier",
        itemsCount: order.lines_count || items.length || 1,
        method,
        totalMinor: Number(order.total_minor ?? 0),
        items,
      };
    });
  }, [ordersQuery.data]);

  const heldCarts = useMemo(() => {
    if (!heldCartsQuery.data || heldCartsQuery.data.length === 0)
      return undefined;
    return heldCartsQuery.data.map((c) => ({
      id: c.id,
      tillName: c.label || "Till 1",
      heldAt: c.held_at || new Date().toISOString(),
      itemsCount: c.item_count || c.lines?.length || 0,
      totalMinor: c.total_minor || 0,
    }));
  }, [heldCartsQuery.data]);

  const handleSendReceipt = async (
    sale: { id: string; receiptNumber: string },
    channel: TReceiptChannel,
    recipient: string,
  ): Promise<boolean> => {
    try {
      const result = await sendReceiptMutation.mutateAsync({
        receipt: sale.id,
        channel,
        recipient,
      });
      if (channel === "whatsapp" && result.download_url) {
        window.open(
          whatsAppLink(
            normalizePhone(recipient),
            `Your receipt ${sale.receiptNumber}: ${result.download_url}`,
          ),
          "_blank",
          "noopener,noreferrer",
        );
      }
      toast.success(
        `Receipt ${sale.receiptNumber} sent by ${channel === "sms" ? "SMS" : channel}`,
      );
      return true;
    } catch (error) {
      toast.error(describeRequestError(error));
      return false;
    }
  };

  const handleDownloadReceiptPdf = async (
    receiptNumber: string,
    orderId?: string,
  ) => {
    try {
      const blob = await receiptPdfMutation.mutateAsync(
        orderId || receiptNumber,
      );
      downloadReceiptBlob(
        blob,
        `receipt-${(receiptNumber || orderId || "download").replace(/[^a-zA-Z0-9_#-]/g, "_")}.pdf`,
      );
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
      initialSales={salesRecords}
      isLoading={ordersQuery.isLoading}
      heldCarts={heldCarts}
      onNewSale={() => router.push(ROUTES.POS)}
      receiptChannels={receiptChannels.data ?? []}
      onSendReceipt={handleSendReceipt}
      isSendingReceipt={sendReceiptMutation.isPending}
      onDownloadReceiptPdf={handleDownloadReceiptPdf}
      isDownloadingReceiptPdf={receiptPdfMutation.isPending}
      onResumeHeldCart={handleResumeHeldCart}
    />
  );
}
