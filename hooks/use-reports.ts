"use client";

import { useQuery } from "@tanstack/react-query";

import type { IReportFilterParams } from "@/interface";
import { queryKeys } from "@/lib";
import {
  getCashierPerformanceReportRequest,
  getDailySalesReportRequest,
  getStockValuationReportRequest,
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
