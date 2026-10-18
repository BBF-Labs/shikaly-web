"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ReportsView, type TReportPeriod } from "@/components/dashboard";
import {
  useCashierPerformanceReportQuery,
  useDailySalesReportQuery,
  useExportCsvMutation,
  useRebuildDailySalesReportMutation,
  useStockValuationReportQuery,
} from "@/hooks/use-reports";
import type { TReportType } from "@/interface";
import { describeRequestError, useScopeStore } from "@/lib";

export default function ReportsPage() {
  const branchId = useScopeStore((state) => state.branchId);
  const [period, setPeriod] = useState<TReportPeriod>("week");

  const queryParams = useMemo(() => {
    const params: { branch_id?: string; interval?: "day" | "week" | "month" } = {};
    if (branchId && branchId !== "all") {
      params.branch_id = branchId;
    }
    if (period === "today" || period === "yesterday") {
      params.interval = "day";
    } else if (period === "week") {
      params.interval = "week";
    } else if (period === "month") {
      params.interval = "month";
    }
    return params;
  }, [branchId, period]);

  const dailySales = useDailySalesReportQuery(queryParams);
  const stockValuation = useStockValuationReportQuery(
    branchId && branchId !== "all" ? branchId : undefined,
  );
  const cashierPerformance = useCashierPerformanceReportQuery(queryParams);

  const exportCsvMutation = useExportCsvMutation();
  const rebuildMutation = useRebuildDailySalesReportMutation();

  const handleExportCsv = async (reportType: TReportType) => {
    try {
      const intervalMap: Record<TReportPeriod, "daily" | "weekly" | "monthly"> = {
        today: "daily",
        yesterday: "daily",
        week: "weekly",
        month: "monthly",
      };

      const blob = await exportCsvMutation.mutateAsync({
        report_type: reportType,
        branch_id: branchId && branchId !== "all" ? branchId : undefined,
        interval: intervalMap[period],
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `shikaly-report-${reportType}-${period}-${new Date().toISOString().slice(0, 10)}.csv`,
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
      isLoading={dailySales.isLoading || stockValuation.isLoading || cashierPerformance.isLoading}
      isExportingCsv={exportCsvMutation.isPending}
      isRebuilding={rebuildMutation.isPending}
      onPeriodChange={(p) => setPeriod(p)}
      onExportCsv={handleExportCsv}
      onRebuildReport={handleRebuildReport}
    />
  );
}
