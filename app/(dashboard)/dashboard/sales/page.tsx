"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  type ISaleRecord,
  type TSalesFilterMethod,
  SalesHistoryView,
} from "@/components/dashboard";
import {
  useHeldCartsQuery,
  useOrdersPageQuery,
  useReceiptPdfMutation,
  useResumeCartMutation,
  useReceiptChannelsQuery,
  useSendReceiptMutation,
} from "@/hooks/use-pos-sell";
import type { TReceiptChannel } from "@/interface";
import { describeRequestError, downloadReceiptBlob, ROUTES } from "@/lib";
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
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [method, setMethod] = useState<TSalesFilterMethod>("all");
  const [offlineSessionOnly, setOfflineSessionOnly] = useState(false);

  const backendPaymentMethod =
    method === "Cash"
      ? "cash"
      : method === "MoMo"
        ? "mobile_money_manual"
        : method === "Card"
          ? "paystack_card"
          : undefined;

  const ordersPageQuery = useOrdersPageQuery({
    status: method === "Voided" ? "voided" : "all",
    payment_method: backendPaymentMethod,
    page,
    per_page: pageSize,
    search: search.trim() || undefined,
    offline_session: offlineSessionOnly || undefined,
  });
  const heldCartsQuery = useHeldCartsQuery();
  const sendReceiptMutation = useSendReceiptMutation();
  const receiptChannels = useReceiptChannelsQuery();
  const resumeCartMutation = useResumeCartMutation();
  const receiptPdfMutation = useReceiptPdfMutation();

  const salesRecords = useMemo<ISaleRecord[]>(() => {
    const orders = ordersPageQuery.data?.items ?? [];
    return orders.map((order) => {
      const primaryPayment = order.payments?.[0];
      const methodRaw = String(primaryPayment?.method ?? "cash").toLowerCase();
      const isVoided =
        order.status === "voided" || order.status === "cancelled";
      const paymentMethodName: "Cash" | "MoMo" | "Card" | "Voided" = isVoided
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
        method: paymentMethodName,
        totalMinor: Number(order.total_minor ?? 0),
        items,
        offlineSession: order.offline_session === true,
      };
    });
  }, [ordersPageQuery.data?.items]);

  const totalItems = ordersPageQuery.data?.total ?? 0;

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
      await sendReceiptMutation.mutateAsync({
        receipt: sale.id,
        channel,
        recipient,
      });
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
      isLoading={ordersPageQuery.isLoading}
      currentPage={page}
      pageSize={pageSize}
      totalItems={totalItems}
      onPageChange={setPage}
      onPageSizeChange={(newSize) => {
        setPageSize(newSize);
        setPage(1);
      }}
      searchQuery={search}
      onSearchChange={(newSearch) => {
        setSearch(newSearch);
        setPage(1);
      }}
      methodFilter={method}
      onMethodFilterChange={(newMethod) => {
        setMethod(newMethod);
        setPage(1);
      }}
      offlineSessionOnly={offlineSessionOnly}
      onOfflineSessionOnlyChange={(only) => {
        setOfflineSessionOnly(only);
        setPage(1);
      }}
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
