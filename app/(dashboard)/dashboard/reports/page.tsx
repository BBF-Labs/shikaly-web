"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ReportsView } from "@/components/dashboard";
import {
  useCashierPerformanceReportQuery,
  useDailySalesReportQuery,
  useExportCsvMutation,
  useRebuildDailySalesReportMutation,
  useStockValuationReportQuery,
} from "@/hooks/use-reports";
import { useBranchesQuery } from "@/hooks/use-tenancy";
import type { IReportFilterParams, TRangePreset, TReportGroupBy, TReportType } from "@/interface";
import { daysAgoISO, describeRequestError, formatDayISO, useScopeStore } from "@/lib";

export default function ReportsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const branchesQuery = useBranchesQuery(businessId || "");
  const [rangePreset, setRangePreset] = useState<TRangePreset>("week");
  const [startDate, setStartDate] = useState<string>(() => daysAgoISO(30));
  const [endDate, setEndDate] = useState<string>(() => formatDayISO(new Date()));
  const [groupBy, setGroupBy] = useState<TReportGroupBy>("daily");

  const queryParams = useMemo<IReportFilterParams>(() => {
    const params: IReportFilterParams = {
      range_preset: rangePreset,
      group_by: groupBy,
    };
    if (branchId && branchId !== "all") {
      params.branch_id = branchId;
    }
    if (rangePreset === "custom") {
      params.start_date = startDate;
      params.end_date = endDate;
    }
    return params;
  }, [branchId, rangePreset, startDate, endDate, groupBy]);

  const dailySales = useDailySalesReportQuery(queryParams);
  const stockValuation = useStockValuationReportQuery(
    branchId && branchId !== "all" ? branchId : undefined,
  );
  const cashierPerformance = useCashierPerformanceReportQuery(queryParams);

  const exportCsvMutation = useExportCsvMutation();
  const rebuildMutation = useRebuildDailySalesReportMutation();

  const handleExportCsv = async (reportType: TReportType) => {
    try {
      const blob = await exportCsvMutation.mutateAsync({
        report_type: reportType,
        branch_id: branchId && branchId !== "all" ? branchId : undefined,
        range_preset: rangePreset,
        start_date: rangePreset === "custom" ? startDate : undefined,
        end_date: rangePreset === "custom" ? endDate : undefined,
        group_by: groupBy,
      } as any);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `shikaly-report-${reportType}-${rangePreset}-${formatDayISO(new Date())}.csv`,
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("CSV report downloaded successfully");
    } catch (err) {
      toast.error(describeRequestError(err) || "Failed to export report CSV");
      throw err;
    }
  };

  const handleRebuildReport = async () => {
    try {
      await rebuildMutation.mutateAsync({
        branch_id: branchId && branchId !== "all" ? branchId : undefined,
      });
      toast.success("Daily sales report recomputed successfully");
      void dailySales.refetch();
    } catch (err) {
      toast.error(describeRequestError(err) || "Failed to recompute daily sales report");
      throw err;
    }
  };

  return (
    <ReportsView
      dailySales={dailySales.data}
      stockValuation={stockValuation.data}
      cashierPerformance={cashierPerformance.data}
      branches={branchesQuery.data ?? []}
      isLoading={dailySales.isLoading || stockValuation.isLoading || cashierPerformance.isLoading}
      isExportingCsv={exportCsvMutation.isPending}
      isRebuilding={rebuildMutation.isPending}
      rangePreset={rangePreset}
      startDate={startDate}
      endDate={endDate}
      groupBy={groupBy}
      onRangePresetChange={(p) => setRangePreset(p)}
      onDateRangeChange={(range) => {
        setStartDate(range?.from ?? "");
        setEndDate(range?.to ?? "");
        setRangePreset("custom");
      }}
      onGroupByChange={(g) => setGroupBy(g)}
      onExportCsv={handleExportCsv}
      onRebuildReport={handleRebuildReport}
    />
  );
}
