"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ReportsView } from "@/components/dashboard";
import type { DateRangeValue } from "@/components/ui/date-picker";
import { useAccess } from "@/hooks/use-access";
import { useHomeMetrics } from "@/hooks/use-home-metrics";
import { useExportCsvMutation, useRebuildDailySalesReportMutation } from "@/hooks/use-reports";
import { useBranchesQuery } from "@/hooks/use-tenancy";
import type { TReportType } from "@/interface";
import { daysAgoISO, describeRequestError, formatDayISO, SCOPE_ALL_VALUE, seesAllBranches, todayRange, useScopeStore } from "@/lib";

export default function ReportsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const branchesQuery = useBranchesQuery(businessId || "");
  const { authorities } = useAccess();
  const [range, setRange] = useState<DateRangeValue>(() => ({ from: daysAgoISO(6), to: todayRange().to }));
  const metrics = useHomeMetrics({ authorities, branchId, range });

  const exportCsvMutation = useExportCsvMutation();
  const rebuildMutation = useRebuildDailySalesReportMutation();
  const scopedBranchId = branchId && branchId !== SCOPE_ALL_VALUE ? branchId : undefined;
  const compareBranches = seesAllBranches(authorities) && (branchesQuery.data?.length ?? 0) > 1;

  const handleExportCsv = async (reportType: TReportType) => {
    try {
      const blob = await exportCsvMutation.mutateAsync({
        report_type: reportType,
        branch_id: scopedBranchId,
        range_preset: "custom",
        start_date: metrics.dates.from,
        end_date: metrics.dates.to,
        group_by: "daily",
      } as any);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `shikaly-report-${reportType}-${metrics.dates.from}-to-${metrics.dates.to}-${formatDayISO(new Date())}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("CSV report downloaded");
    } catch (err) {
      toast.error(describeRequestError(err) || "Could not export the report");
      throw err;
    }
  };

  const handleRebuildReport = async () => {
    try {
      await rebuildMutation.mutateAsync({ branch_id: scopedBranchId });
      toast.success("Figures refreshed");
    } catch (err) {
      toast.error(describeRequestError(err) || "Could not refresh the figures");
      throw err;
    }
  };

  return (
    <ReportsView
      authorities={authorities}
      metrics={metrics}
      branches={branchesQuery.data ?? []}
      compareBranches={compareBranches}
      range={range}
      onRangeChange={(value) => setRange(value ?? { from: daysAgoISO(6), to: todayRange().to })}
      isExportingCsv={exportCsvMutation.isPending}
      isRebuilding={rebuildMutation.isPending}
      onExportCsv={handleExportCsv}
      onRebuildReport={handleRebuildReport}
    />
  );
}
