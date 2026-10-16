"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  adjustStockRequest,
  getBatchesRequest,
  getLowStockRequest,
  getStockLevelsRequest,
  receiveBatchRequest,
  transferStockRequest,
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
