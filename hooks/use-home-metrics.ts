"use client";

import { addDays, differenceInCalendarDays, format as formatDate, parseISO } from "date-fns";
import { useMemo } from "react";

import { useApprovalRequestsQuery } from "@/hooks/use-approvals";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useFeedbackReportQuery } from "@/hooks/use-feedback";
import {
  useCashierPerformanceReportQuery,
  useDailySalesReportQuery,
  useSalesByHourQuery,
  useSalesByProductQuery,
  useStockValuationReportQuery,
} from "@/hooks/use-reports";
import { useShiftsQuery } from "@/hooks/use-shifts";
import type { IAuthority, IReportFilterParams } from "@/interface";
import { canViewApprovals, canViewSalesReports, canViewShifts, SCOPE_ALL_VALUE } from "@/lib";

const DAY_FORMAT = "yyyy-MM-dd";
const MAX_WINDOW_DAYS = 62;

export interface IHomeDates {
  /** Days in the picked range. */
  days: number;
  /** Days drawn on the trend chart: the range, or a week when the range is shorter. */
  windowDays: number;
  from: string;
  to: string;
  previousFrom: string;
  previousTo: string;
  windowFrom: string;
  windowPreviousFrom: string;
  windowPreviousTo: string;
}

const customRange = (from: string, to: string, branchId: string): IReportFilterParams => ({
  range_preset: "custom",
  start_date: from,
  end_date: to,
  ...(branchId && branchId !== SCOPE_ALL_VALUE ? { branch_id: branchId } : {}),
});

/** Everything the home's metric blocks read, fetched in one place so the components stay pure. */
export function useHomeMetrics({
  authorities,
  branchId,
  range,
}: {
  authorities?: IAuthority[];
  branchId: string;
  range: { from?: string; to?: string };
}) {
  const { hasDrawerShifts } = useBusinessCapabilities();
  const allowedSales = canViewSalesReports(authorities);
  const allowedApprovals = canViewApprovals(authorities);
  const allowedShifts = hasDrawerShifts && canViewShifts(authorities);

  const dates = useMemo<IHomeDates>(() => {
    const to = range.to ? parseISO(range.to) : new Date();
    const from = range.from ? parseISO(range.from) : to;
    const days = Math.max(1, differenceInCalendarDays(to, from) + 1);
    const windowDays = Math.min(MAX_WINDOW_DAYS, Math.max(days, 7));
    const windowFrom = addDays(to, -(windowDays - 1));
    const previousTo = addDays(from, -1);
    const previousFrom = addDays(previousTo, -(days - 1));
    const windowPreviousTo = addDays(windowFrom, -1);
    const windowPreviousFrom = addDays(windowPreviousTo, -(windowDays - 1));
    const f = (date: Date) => formatDate(date, DAY_FORMAT);
    return {
      days,
      windowDays,
      from: f(from),
      to: f(to),
      previousFrom: f(previousFrom),
      previousTo: f(previousTo),
      windowFrom: f(windowFrom),
      windowPreviousFrom: f(windowPreviousFrom),
      windowPreviousTo: f(windowPreviousTo),
    };
  }, [range.from, range.to]);

  const rangeParams = customRange(dates.from, dates.to, branchId);
  const branchFilter = branchId && branchId !== SCOPE_ALL_VALUE ? { branch_id: branchId } : {};

  const sales = useDailySalesReportQuery(rangeParams);
  const previousSales = useDailySalesReportQuery(customRange(dates.previousFrom, dates.previousTo, branchId));
  const windowSales = useDailySalesReportQuery(customRange(dates.windowFrom, dates.to, branchId));
  const previousWindowSales = useDailySalesReportQuery(customRange(dates.windowPreviousFrom, dates.windowPreviousTo, branchId));
  const products = useSalesByProductQuery(rangeParams, allowedSales);
  const valuation = useStockValuationReportQuery(branchId && branchId !== SCOPE_ALL_VALUE ? branchId : undefined);
  const staff = useCashierPerformanceReportQuery(rangeParams);
  const hours = useSalesByHourQuery(rangeParams, allowedSales);
  const feedback = useFeedbackReportQuery({ from: dates.from, to: dates.to, ...branchFilter });
  const approvals = useApprovalRequestsQuery({ status: "pending" });
  const shifts = useShiftsQuery({ status: "open" });

  return {
    dates,
    sales: sales.data,
    previousSales: previousSales.data,
    windowSales: windowSales.data,
    previousWindowSales: previousWindowSales.data,
    products: products.data,
    stockValuation: valuation.data,
    staff: staff.data,
    hours: hours.data,
    rating: feedback.data?.overall ?? null,
    pendingApprovals: allowedApprovals ? (approvals.data?.length ?? 0) : null,
    openTills: allowedShifts ? (shifts.data ?? []).filter((shift) => shift.status === "open").length : null,
  };
}

export type THomeMetrics = ReturnType<typeof useHomeMetrics>;
