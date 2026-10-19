"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { IListOrdersParams } from "@/interface";
import { queryKeys } from "@/lib";
import {
  calculateCartRequest,
  checkoutRequest,
  getCurrentShiftRequest,
  getProductByBarcodeRequest,
  getReceiptPdfRequest,
  getReceiptRequest,
  holdCartRequest,
  listHeldCartsRequest,
  listOrdersRequest,
  listProductsRequest,
  processReturnRequest,
  requestManagerApprovalRequest,
  resumeCartRequest,
  sendReceiptRequest,
} from "@/services/pos-sell.service";

/** The catalogue changes rarely mid-shift; the till keeps it warm for instant scans and search. */
const CATALOGUE_STALE_MS = 5 * 60 * 1000;

/** The branch's sellable products, cached for instant local scans and search. */
export function useSellCatalogueQuery(enabled = true, branchId?: string | null) {
  return useQuery({
    queryKey: branchId ? [...queryKeys.sell.catalogue(), branchId] : queryKeys.sell.catalogue(),
    queryFn: () => listProductsRequest(branchId ? { branch_id: branchId } : {}),
    enabled,
    staleTime: CATALOGUE_STALE_MS,
  });
}

/** Server-side product search, for products beyond the cached catalogue page. */
export function useProductSearchQuery(term: string, enabled: boolean, branchId?: string | null) {
  return useQuery({
    queryKey: branchId ? [...queryKeys.sell.search(term), branchId] : queryKeys.sell.search(term),
    queryFn: () => listProductsRequest({ search: term, ...(branchId ? { branch_id: branchId } : {}) }),
    enabled: enabled && term.length > 0,
    placeholderData: keepPreviousData,
  });
}

/** Looks a scanned barcode up on the server when it isn't in the cached catalogue. */
export function useBarcodeLookupMutation() {
  return useMutation({ mutationFn: getProductByBarcodeRequest });
}

export function useCurrentShiftQuery(enabled = true, deviceId?: string | null) {
  return useQuery({
    queryKey: deviceId ? [...queryKeys.sell.currentShift(), deviceId] : queryKeys.sell.currentShift(),
    queryFn: () => getCurrentShiftRequest(deviceId),
    enabled,
    staleTime: 0,
  });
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sell.heldCarts() }),
  });
}

/** Takes a held cart back. */
export function useResumeCartMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resumeCartRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sell.heldCarts() }),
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
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.catalogue() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.currentShift() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.orders() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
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

/** Downloads or streams the printable PDF of a receipt. */
export function useReceiptPdfMutation() {
  return useMutation({ mutationFn: getReceiptPdfRequest });
}

/** Refunds lines from a past sale. */
export function useReturnMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: processReturnRequest,
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.receipt(result.receipt_number) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.catalogue() });
    },
  });
}
