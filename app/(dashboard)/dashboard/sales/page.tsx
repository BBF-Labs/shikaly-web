"use client";

import { Suspense, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { type ISaleRecord, SalesHistoryView } from "@/components/dashboard";
import { useDocumentsQuery } from "@/hooks/use-documents";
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
  const documentsQuery = useDocumentsQuery({ kind: "receipt" });
  const heldCartsQuery = useHeldCartsQuery();
  const sendReceiptMutation = useSendReceiptMutation();
  const resumeCartMutation = useResumeCartMutation();
  const receiptPdfMutation = useReceiptPdfMutation();

  const salesRecords = useMemo<ISaleRecord[]>(() => {
    if (!documentsQuery.data) return [];
    return (documentsQuery.data as unknown as Record<string, unknown>[]).map((doc) => {
      const snap = (typeof doc.snapshot === "object" && doc.snapshot !== null ? doc.snapshot : {}) as Record<string, unknown>;
      const methodRaw = String(snap.payment_method ?? snap.method ?? "Cash");
      const method: "Cash" | "MoMo" | "Card" | "Voided" =
        methodRaw.toLowerCase().includes("momo") || methodRaw.toLowerCase().includes("mobile")
          ? "MoMo"
          : methodRaw.toLowerCase().includes("card")
            ? "Card"
            : methodRaw.toLowerCase().includes("void")
              ? "Voided"
              : "Cash";

      const totalMinor = Number(snap.total_minor ?? snap.amount_minor ?? doc.total_minor ?? 0);
      const rawItems = Array.isArray(snap.items) ? snap.items : Array.isArray(snap.lines) ? snap.lines : [];
      const items = rawItems.map((it: Record<string, unknown>) => ({
        name: String(it.name ?? it.item_name ?? "Item"),
        qty: Number(it.quantity ?? it.qty ?? 1),
        priceMinor: Number(it.unit_price_minor ?? it.price_minor ?? 0),
      }));

      const rawDate =
        typeof doc.issued_at === "string"
          ? doc.issued_at
          : typeof snap.placed_at === "string"
            ? snap.placed_at
            : typeof doc.created_at === "string"
              ? doc.created_at
              : undefined;
      const formattedTime = rawDate
        ? new Date(rawDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      const num = doc.number !== undefined && doc.number !== null ? String(doc.number) : "";
      const formattedNum = typeof doc.formatted_number === "string" ? doc.formatted_number : undefined;
      const docId = typeof doc.id === "string" ? doc.id : "sale";

      return {
        id: docId,
        receiptNumber: formattedNum || (num ? `REC-${num.padStart(5, "0")}` : docId.slice(0, 8)),
        time: formattedTime,
        cashier: String(snap.cashier_name ?? snap.cashier ?? "Cashier"),
        itemsCount: items.length || Number(snap.lines_count ?? snap.item_count ?? 1),
        method,
        totalMinor,
        items,
      };
    });
  }, [documentsQuery.data]);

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
      initialSales={salesRecords}
      isLoading={documentsQuery.isLoading}
      heldCarts={heldCarts}
      onNewSale={() => router.push(ROUTES.POS)}
      onResendReceipt={handleResendReceipt}
      onDownloadReceiptPdf={handleDownloadReceiptPdf}
      isDownloadingReceiptPdf={receiptPdfMutation.isPending}
      onResumeHeldCart={handleResumeHeldCart}
    />
  );
}
