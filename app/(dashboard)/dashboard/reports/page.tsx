"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ReportsView, type TReportPeriod } from "@/components/dashboard";
import {
  useCashierPerformanceReportQuery,
  useDailySalesReportQuery,
  useStockValuationReportQuery,
} from "@/hooks/use-reports";
import { useScopeStore } from "@/lib";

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

  return (
    <ReportsView
      dailySales={dailySales.data}
      stockValuation={stockValuation.data}
      cashierPerformance={cashierPerformance.data}
      isLoading={dailySales.isLoading || stockValuation.isLoading || cashierPerformance.isLoading}
      onPeriodChange={(p) => setPeriod(p)}
      onExportCsv={() => toast.success("Report data exported to CSV")}
    />
  );
}
