"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { IReceiveStockTransferRequest } from "@/interface";
import { queryKeys } from "@/lib";
import {
  adjustStockRequest,
  archiveStockLocationRequest,
  cancelStockTransferRequest,
  createStockLocationRequest,
  createSupplierRequest,
  createStockTransferOrderRequest,
  dispatchStockTransferRequest,
  getBatchesPageRequest,
  getBatchesRequest,
  getLowStockRequest,
  getStockLevelsRequest,
  getStockLocationsRequest,
  getStockTransferRequest,
  getStockTransfersPageRequest,
  getStockTransfersRequest,
  getSuppliersRequest,
  mergeSuppliersRequest,
  receiveBatchRequest,
  receiveStockTransferRequest,
  transferStockRequest,
  updateSupplierRequest,
} from "@/services/inventory.service";

/** Reads product stock levels for the selected branch or across all branches. */
export function useStockQuery(branchId?: string) {
  return useQuery({
    queryKey: queryKeys.inventory.stock(branchId),
    queryFn: () => getStockLevelsRequest(branchId ? { branch_id: branchId } : {}),
  });
}

/** Reads items that have reached or dropped below their reorder threshold. */
export function useLowStockQuery(branchId?: string) {
  return useQuery({
    queryKey: queryKeys.inventory.lowStock(branchId),
    queryFn: () => getLowStockRequest(branchId ? { branch_id: branchId } : {}),
  });
}

/** Reads FEFO batches and expiry status for items. */
export function useBatchesQuery(branchId?: string) {
  return useQuery({
    queryKey: queryKeys.inventory.batches(branchId),
    queryFn: () => getBatchesRequest(branchId ? { branch_id: branchId } : {}),
  });
}

/** Reads paginated FEFO batches and expiry status for items. */
export function useBatchesPageQuery(
  params: {
    branch_id?: string;
    page?: number;
    per_page?: number;
    search?: string;
  } = {},
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.inventory.batches(params.branch_id ? `${params.branch_id}:${params.page}:${params.per_page}:${params.search ?? ""}` : undefined),
    queryFn: () => getBatchesPageRequest(params),
    enabled,
  });
}

/** Mutates stock levels with a count, damage write-off, or correction. */
export function useAdjustStockMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adjustStockRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

/** Receives a new batch of stock into a branch inventory. */
export function useReceiveBatchMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: receiveBatchRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

/** Transfers items between branches. */
export function useTransferStockMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: transferStockRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

/** Lists all stock locations (branch stores, standalone warehouses, quarantine). */
export function useStockLocationsQuery(params: { branch_id?: string; active_only?: boolean } = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.inventory.locations(params),
    queryFn: () => getStockLocationsRequest(params),
    enabled,
  });
}

/** Creates a new stock location. */
export function useCreateStockLocationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createStockLocationRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

/** Archives an empty stock location. */
export function useArchiveStockLocationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveStockLocationRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

/** Lists inter-location stock transfer orders. */
export function useStockTransfersQuery(params: { status?: string; branch_id?: string } = {}) {
  return useQuery({
    queryKey: queryKeys.inventory.transfers(params),
    queryFn: () => getStockTransfersRequest(params),
  });
}

/** Lists paginated inter-location stock transfer orders. */
export function useStockTransfersPageQuery(
  params: {
    status?: string;
    branch_id?: string;
    page?: number;
    per_page?: number;
    search?: string;
  } = {},
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.inventory.transfers(params as Record<string, unknown>),
    queryFn: () => getStockTransfersPageRequest(params),
    enabled,
  });
}

/** Reads a single stock transfer order. */
export function useStockTransferQuery(transferId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.inventory.transfer(transferId),
    queryFn: () => getStockTransferRequest(transferId),
    enabled: enabled && !!transferId,
  });
}

/** Creates an inter-location stock transfer order. */
export function useCreateStockTransferOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createStockTransferOrderRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

/** Dispatches a stock transfer into transit. */
export function useDispatchStockTransferMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (transferId: string) => dispatchStockTransferRequest(transferId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

/** Receives items at the destination location. */
export function useReceiveStockTransferMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ transferId, body }: { transferId: string; body?: IReceiveStockTransferRequest }) =>
      receiveStockTransferRequest(transferId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

/** Cancels an in-transit transfer and reverses deducted stock back to source. */
export function useCancelStockTransferMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ transferId, reason }: { transferId: string; reason?: string }) =>
      cancelStockTransferRequest(transferId, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}


/** Lists suppliers, most recently used first, filtered by an optional name search. */
export function useSuppliersQuery(search = "", enabled = true) {
  const q = search.trim();
  return useQuery({
    queryKey: queryKeys.inventory.supplierSearch(q),
    queryFn: () => getSuppliersRequest({ q: q || undefined, limit: 200 }),
    enabled,
    staleTime: 60_000,
  });
}

/** Creates a supplier (or returns the existing one with an equivalent name). */
export function useCreateSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSupplierRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.suppliers() });
    },
  });
}

/** Renames a supplier or updates its contact details. */
export function useUpdateSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSupplierRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

/** Merges duplicate suppliers into one. */
export function useMergeSuppliersMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mergeSuppliersRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}
