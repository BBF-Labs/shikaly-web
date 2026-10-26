"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { IExportCsvRequest, IRebuildReportRequest, IReportFilterParams, ISalesBreakdownProductItem, ISalesByHourItem } from "@/interface";
import { queryKeys } from "@/lib";
import {
  createExportJobRequest,
  exportReportsCsvRequest,
  getCashierPerformanceReportRequest,
  getDailySalesReportRequest,
  getExportJobRequest,
  getReportResultsRequest,
  getSalesBreakdownRequest,
  getStockValuationReportRequest,
  listReportCatalogueRequest,
  rebuildDailySalesReportRequest,
} from "@/services/reports.service";

/** Reads aggregated daily sales and payment breakdown. */
export function useDailySalesReportQuery(params: IReportFilterParams = {}) {
  return useQuery({
    queryKey: queryKeys.reports.dailySales(params as Record<string, unknown>),
    queryFn: () => getDailySalesReportRequest(params),
  });
}

/** Reads stock valuation report comparing cost vs retail price. */
export function useStockValuationReportQuery(branchId?: string) {
  return useQuery({
    queryKey: queryKeys.reports.stockValuation(branchId),
    queryFn: () => getStockValuationReportRequest(branchId ? { branch_id: branchId } : {}),
  });
}

/** Reads cashier performance summary including sales counts and refunds. */
export function useCashierPerformanceReportQuery(params: IReportFilterParams = {}) {
  return useQuery({
    queryKey: queryKeys.reports.cashierPerformance(params as Record<string, unknown>),
    queryFn: () => getCashierPerformanceReportRequest(params),
  });
}

/** Streams direct CSV export for specified report type. */
export function useExportCsvMutation() {
  return useMutation({
    mutationFn: (data: IExportCsvRequest) => exportReportsCsvRequest(data),
  });
}

/** Enqueues an asynchronous CSV report export job. */
export function useCreateExportJobMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IExportCsvRequest) => createExportJobRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  });
}

/** Retrieves status of an asynchronous report export job. */
export function useExportJobQuery(jobId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.reports.exportJob(jobId),
    queryFn: () => getExportJobRequest(jobId),
    enabled: enabled && !!jobId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "queued" || status === "processing" ? 2000 : false;
    },
  });
}

/** Rebuilds daily sales report cache. */
export function useRebuildDailySalesReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data?: IRebuildReportRequest) => rebuildDailySalesReportRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  });
}

/** Reads available report catalogue datasets. */
export function useReportCatalogueQuery() {
  return useQuery({
    queryKey: queryKeys.reports.catalog(),
    queryFn: () => listReportCatalogueRequest(),
  });
}

/** Computes or retrieves precomputed report results. */
export function useReportResultsQuery(reportId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.reports.results(reportId),
    queryFn: () => getReportResultsRequest(reportId),
    enabled: enabled && !!reportId,
  });
}

/** Revenue and units per product for a period (ids only; names come from the stock valuation list). */
export function useSalesByProductQuery(params: IReportFilterParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.reports.results("sales-by-product", params as Record<string, unknown>),
    queryFn: () => getSalesBreakdownRequest<ISalesBreakdownProductItem>("sales-by-product", params),
    enabled,
  });
}

/** Orders and revenue per weekday and hour for a period. */
export function useSalesByHourQuery(params: IReportFilterParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.reports.results("sales-by-hour", params as Record<string, unknown>),
    queryFn: () => getSalesBreakdownRequest<ISalesByHourItem>("sales-by-hour", params),
    enabled,
    retry: false,
  });
}
