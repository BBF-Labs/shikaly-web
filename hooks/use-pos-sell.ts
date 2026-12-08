"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { pullTillChanges } from "@/hooks/use-till";
import type { IListOrdersParams } from "@/interface";
import { listTillProducts, loadLocalFirstCatalogue, queryKeys } from "@/lib";
import {
  calculateCartRequest,
  cancelPaymentRequest,
  checkoutRequest,
  issuePaymentLinkRequest,
  getOrderRequest,
  getProductByBarcodeRequest,
  getReceiptChannelsRequest,
  getReceiptThermalRequest,
  getRefundThermalRequest,
  waitForReceiptPdf,
  getReceiptRequest,
  holdCartRequest,
  listHeldCartsRequest,
  listOrdersPageRequest,
  listOrdersRequest,
  listProductsRequest,
  processReturnRequest,
  requestManagerApprovalRequest,
  resumeCartRequest,
  sendReceiptRequest,
} from "@/services/pos-sell.service";

/** The catalogue changes rarely mid-shift; the till keeps it warm for instant scans and search. */
const CATALOGUE_STALE_MS = 5 * 60 * 1000;

/** The branch's sellable products, cached for instant local scans and search; a paired till reads its IndexedDB catalogue first. */
export function useSellCatalogueQuery(
  enabled = true,
  branchId?: string | null,
  deviceToken?: string | null,
) {
  return useQuery({
    queryKey: branchId
      ? [...queryKeys.sell.catalogue(), branchId]
      : queryKeys.sell.catalogue(),
    queryFn: () =>
      deviceToken
        ? loadLocalFirstCatalogue({
            readLocal: listTillProducts,
            pullChanges: () => pullTillChanges(deviceToken),
            online: typeof navigator === "undefined" || navigator.onLine,
          })
        : listProductsRequest(branchId ? { branch_id: branchId } : {}),
    enabled,
    staleTime: CATALOGUE_STALE_MS,
    // A till answers from IndexedDB offline, so the query must run instead of pausing for the network.
    networkMode: deviceToken ? "always" : "online",
  });
}

/** Server-side product search, for products beyond the cached catalogue page. */
export function useProductSearchQuery(
  term: string,
  enabled: boolean,
  branchId?: string | null,
) {
  return useQuery({
    queryKey: branchId
      ? [...queryKeys.sell.search(term), branchId]
      : queryKeys.sell.search(term),
    queryFn: () =>
      listProductsRequest({
        search: term,
        ...(branchId ? { branch_id: branchId } : {}),
      }),
    enabled: enabled && term.length > 0,
    placeholderData: keepPreviousData,
  });
}

/** Looks a scanned barcode up on the server when it isn't in the cached catalogue. */
export function useBarcodeLookupMutation() {
  return useMutation({ mutationFn: getProductByBarcodeRequest });
}

/** Carts parked on this till. */
export function useHeldCartsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.sell.heldCarts(),
    queryFn: listHeldCartsRequest,
    enabled,
    staleTime: 0,
  });
}

/** Parks the current cart. */
export function useHoldCartMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: holdCartRequest,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.sell.heldCarts() }),
  });
}

/** Takes a held cart back. */
export function useResumeCartMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resumeCartRequest,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.sell.heldCarts() }),
  });
}

/** Calculates dynamic item prices, line totals, discounts, and taxes on server. */
export function useCalculateCartMutation() {
  return useMutation({
    mutationFn: calculateCartRequest,
  });
}

/** Records a sale; refreshes stock and the shift's running totals. */
export function useCheckoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkoutRequest,
    onSuccess: (result) => {
      if (result.kind !== "completed") return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sell.catalogue(),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.orders() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
    },
  });
}

const ORDER_POLL_MS = 3000;

/** One order, re-read on a short poll only while its payment is pending and the live channel is down. */
export function useOrderQuery(orderId: string | null, poll: boolean) {
  return useQuery({
    queryKey: queryKeys.sell.order(orderId ?? ""),
    queryFn: () => getOrderRequest(orderId ?? ""),
    enabled: !!orderId,
    staleTime: 0,
    refetchInterval: poll ? ORDER_POLL_MS : false,
  });
}

/** Cancels the card or mobile money charge behind an awaiting order; the server settles whether it was paid. */
export function useCancelPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelPaymentRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sell.catalogue(),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.orders() });
    },
  });
}

export function useOrdersQuery(params: IListOrdersParams = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.sell.orders(params as Record<string, unknown>),
    queryFn: () => listOrdersRequest(params),
    enabled,
    staleTime: 30 * 1000,
  });
}

export function useOrdersPageQuery(
  params: IListOrdersParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.sell.orders(params as Record<string, unknown>),
    queryFn: () => listOrdersPageRequest(params),
    enabled,
    staleTime: 30 * 1000,
  });
}

/** A manager's PIN approves a discount, an expired item or a refund. */
export function useManagerApprovalMutation() {
  return useMutation({ mutationFn: requestManagerApprovalRequest });
}

/** A past sale by receipt number, for a return; idle until a number is entered. */
export function useReceiptQuery(receipt: string) {
  return useQuery({
    queryKey: queryKeys.sell.receipt(receipt),
    queryFn: () => getReceiptRequest(receipt),
    enabled: receipt.length > 0,
    staleTime: 0,
  });
}

/** Sends a receipt by SMS or WhatsApp from Shikaly's own number. */
export function useSendReceiptMutation() {
  return useMutation({ mutationFn: sendReceiptRequest });
}

/** The backend's thermal template data for a synced receipt, so the till's slip matches the PDF exactly. */
export function useReceiptThermalQuery(receipt: string | null | undefined) {
  return useQuery({
    queryKey: [...queryKeys.sell.all, "receipt-thermal", receipt],
    queryFn: () => getReceiptThermalRequest(receipt as string),
    enabled: !!receipt,
    staleTime: 60 * 1000,
    retry: false,
  });
}

/** The backend's thermal refund receipt data, so the refund slip matches its PDF. */
export function useRefundThermalQuery(documentId: string | null | undefined) {
  return useQuery({
    queryKey: [...queryKeys.sell.all, "refund-thermal", documentId],
    queryFn: () => getRefundThermalRequest(documentId as string),
    enabled: !!documentId,
    staleTime: 60 * 1000,
    retry: false,
  });
}

/** The channels the backend allows for sharing a receipt (email, SMS, WhatsApp). */
export function useReceiptChannelsQuery() {
  return useQuery({
    queryKey: [...queryKeys.sell.all, "receipt-channels"],
    queryFn: getReceiptChannelsRequest,
    staleTime: 5 * 60 * 1000,
  });
}

/** Downloads or streams the printable PDF of a receipt. */
export function useReceiptPdfMutation() {
  return useMutation({ mutationFn: waitForReceiptPdf });
}

/** The backend's receipt PDF for a synced sale, waited for while it is produced, so the till shows and prints exactly that file. */
export function useReceiptPdfPreviewQuery(receipt: string | null | undefined) {
  return useQuery({
    queryKey: [...queryKeys.sell.all, "receipt-pdf", receipt],
    queryFn: () => waitForReceiptPdf(receipt as string),
    enabled: !!receipt,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

/** Refunds lines from a past sale. */
export function useReturnMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: processReturnRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.sell.all, "receipt"],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sell.catalogue(),
      });
    },
  });
}

/** Makes the link a customer pays from for an unpaid sale. */
export function useIssuePaymentLinkMutation() {
  return useMutation({ mutationFn: issuePaymentLinkRequest });
}
