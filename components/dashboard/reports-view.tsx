"use client";

import {
  Calendar,
  CheckCircle2,
  Download,
  Layers,
  RefreshCw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { type ColumnDef, DataTable } from "@/components/ui/data-table";
import { DatePicker, type DateRangeValue } from "@/components/ui/date-picker";
import { KpiCard } from "@/components/ui/kpi-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDayISO, presetDateRange, toPickerPresetKey, toServerRangePreset, currencySymbol, minorToMajor } from "@/lib";
import { cn, formatCompactNumber } from "@/lib/utils";

import type {
  IBranch,
  ICashierPerformanceItem,
  IDailySalesReportItem,
  IDailySalesReportResponse,
  IStockValuationReportItem,
  TRangePreset,
  TReportGroupBy,
  TReportType,
} from "@/interface";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

const GROUP_BY_OPTIONS: { value: TReportGroupBy; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

export type TReportPeriod = TRangePreset;
export type TReportBreakdown = "branch" | "product" | "method" | "staff";

export interface ReportsViewProps {
  dailySales?: IDailySalesReportResponse | IDailySalesReportItem[];
  stockValuation?: IStockValuationReportItem[];
  cashierPerformance?: ICashierPerformanceItem[];
  branches?: IBranch[];
  isLoading?: boolean;
  isExportingCsv?: boolean;
  isRebuilding?: boolean;
  rangePreset?: TRangePreset;
  startDate?: string;
  endDate?: string;
  groupBy?: TReportGroupBy;
  onExportCsv?: (reportType: TReportType) => Promise<void> | void;
  onRebuildReport?: () => Promise<void> | void;
  onRangePresetChange?: (preset: TRangePreset) => void;
  onDateRangeChange?: (range: DateRangeValue | undefined) => void;
  onGroupByChange?: (groupBy: TReportGroupBy) => void;
  onPeriodChange?: (period: TReportPeriod) => void;
}

const PRESET_LABELS: Record<TRangePreset, string> = {
  day: "Today",
  week: "This week",
  month: "This month",
  year: "This year",
  custom: "Custom",
};

const METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  mobile_money: "Mobile Money (MoMo)",
  card: "Card",
};

const CHART_COLORS = [
  "var(--mint, #10b981)",
  "var(--electric-gold, #f59e0b)",
  "var(--slate-teal, #0f766e)",
  "var(--clay, #e06d53)",
  "var(--lilac, #a855f7)",
];

export function ReportsView({
  dailySales,
  stockValuation,
  cashierPerformance,
  branches = [],
  isLoading: _isLoading,
  isExportingCsv = false,
  isRebuilding = false,
  rangePreset: controlledPreset,
  startDate = "",
  endDate = "",
  groupBy = "daily",
  onExportCsv,
  onRebuildReport,
  onRangePresetChange,
  onDateRangeChange,
  onGroupByChange,
  onPeriodChange,
}: ReportsViewProps) {
  const { currency, exponent, format: formatPrice } = useBusinessCurrency();
  const [internalPreset, setInternalPreset] = useState<TRangePreset>("week");
  const [breakdown, setBreakdown] = useState<TReportBreakdown>("branch");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(typeof window !== "undefined" && window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const preset = controlledPreset ?? internalPreset;
  const [maxDate] = useState(() => formatDayISO(new Date()));
  const presetKey = toPickerPresetKey(preset);
  const presetRange = presetKey ? presetDateRange(presetKey) : null;
  const pickerValue: DateRangeValue = presetRange
    ? { from: presetRange.date_from, to: presetRange.date_to }
    : { from: startDate, to: endDate };

  const setPreset = (p: TRangePreset) => {
    setInternalPreset(p);
    onRangePresetChange?.(p);
    onPeriodChange?.(p);
  };

  const reportResponse = useMemo(() => {
    if (!dailySales) return null;
    if ("total_sales_minor" in dailySales) {
      return dailySales as IDailySalesReportResponse;
    }
    return null;
  }, [dailySales]);

  // True Store-Wide Totals directly pre-computed by the backend. No frontend reduce/summing.
  const totalRevenueMinor = reportResponse ? reportResponse.total_sales_minor || 0 : 0;
  const totalOrders = reportResponse ? (reportResponse.total_orders || 0) : 0;
  const avgBasketMinor = reportResponse ? reportResponse.avg_basket_minor || 0 : 0;

  const activeData = useMemo(() => {
    if (breakdown === "method") {
      if (reportResponse?.payment_methods && reportResponse.payment_methods.length > 0) {
        return reportResponse.payment_methods.map((pm) => ({
          name: METHOD_LABELS[pm.payment_method] || pm.payment_method,
          amountMinor: pm.sales_minor || 0,
          orders: pm.orders_count || 0,
          share: pm.share || 0,
        }));
      }
    }

    if (breakdown === "branch") {
      if (reportResponse?.branch_sales && reportResponse.branch_sales.length > 0) {
        return reportResponse.branch_sales.map((bs) => {
          const matchedBranch = branches?.find((b) => b.id === bs.branch_id);
          const rawName =
            bs.branch_name && !bs.branch_name.startsWith("Branch #") && bs.branch_name !== "Main Branch"
              ? bs.branch_name
              : matchedBranch?.name || bs.branch_name || "Main Branch";

          return {
            name: rawName,
            amountMinor: bs.sales_minor || 0,
            orders: bs.orders_count || 0,
            share: bs.share || 0,
          };
        });
      }
    }

    if (breakdown === "staff" && cashierPerformance && cashierPerformance.length > 0) {
      const totalMinor = cashierPerformance.reduce((acc, c) => acc + (c.total_sales_minor || 0), 0) || 1;
      return cashierPerformance.map((cp) => ({
        name: cp.cashier_name || "Staff Member",
        amountMinor: cp.total_sales_minor || 0,
        orders: cp.sales_count || 0,
        share: Math.round(((cp.total_sales_minor || 0) / totalMinor) * 100),
      }));
    }

    if (breakdown === "product" && stockValuation && stockValuation.length > 0) {
      const allProducts = [...stockValuation];
      const totalVal = allProducts.reduce((sum, p) => sum + (p.valuation_minor ?? p.total_cost_minor ?? 0), 0) || 1;
      return allProducts.map((p) => {
        const val = p.valuation_minor ?? p.total_cost_minor ?? 0;
        return {
          name: p.name,
          amountMinor: val,
          orders: p.quantity_on_hand || 0,
          share: Math.round((val / totalVal) * 100),
        };
      });
    }

    return [];
  }, [breakdown, reportResponse, cashierPerformance, stockValuation, branches]);

  const breakdownColumns: ColumnDef<(typeof activeData)[number]>[] = useMemo(
    () => [
      {
        id: "name",
        header: "Group Name",
        accessorKey: "name",
        sortable: true,
        className: "px-6 py-3.5 font-semibold text-ink",
        headerClassName: "px-6 py-3 font-semibold text-muted",
      },
      {
        id: "orders",
        header: "Orders / Units",
        accessorKey: "orders",
        sortable: true,
        className: "px-6 py-3.5 text-right font-medium text-muted",
        headerClassName: "px-6 py-3 text-right font-semibold text-muted",
        cell: ({ row }) => (
          <div className="text-right font-medium text-muted">
            {row.orders.toLocaleString()}
          </div>
        ),
      },
      {
        id: "amountMinor",
        header: "Revenue",
        accessorKey: "amountMinor",
        sortable: true,
        className: "px-6 py-3.5 text-right font-semibold text-ink",
        headerClassName: "px-6 py-3 text-right font-semibold text-muted",
        cell: ({ row }) => (
          <div className="text-right font-semibold text-ink">
            {formatPrice(row.amountMinor)}
          </div>
        ),
      },
      {
        id: "share",
        header: "Volume Share",
        accessorKey: "share",
        sortable: true,
        className: "px-6 py-3.5 text-right",
        headerClassName: "px-6 py-3 text-right font-semibold text-muted",
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2">
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-subtle">
              <div
                className="h-full rounded-full bg-mint"
                style={{ width: `${Math.min(100, row.share)}%` }}
              />
            </div>
            <span className="w-8 text-xs font-semibold text-muted">{row.share}%</span>
          </div>
        ),
      },
    ],
    [formatPrice],
  );

  const handleExport = async () => {
    const reportTypeMap: Record<TReportBreakdown, TReportType> = {
      branch: "daily-sales",
      product: "sales-by-product",
      method: "sales-by-payment-method",
      staff: "cashier-performance",
    };
    const reportType = reportTypeMap[breakdown] ?? "daily-sales";

    if (onExportCsv) {
      try {
        await onExportCsv(reportType);
        return;
      } catch {
        // Fall back to direct CSV trigger if needed
      }
    }

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [`Name,Orders,Revenue (${currency ?? ""}),Share (%)`]
        .concat(activeData.map((d) => `"${d.name}",${d.orders},${minorToMajor(d.amountMinor, exponent)},${d.share}`))
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `shikaly-report-${breakdown}-${preset}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToastMsg("CSV report exported successfully");
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-[1rem] bg-(--lp-ink) px-4 py-3 text-sm font-semibold text-white animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">Reports</h1>
          <p className="mt-1 text-sm text-muted">Sales and performance breakdown across branches, products and staff.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Breakdown selector */}
          <Select
            value={breakdown}
            onValueChange={(val) => val && setBreakdown(val as TReportBreakdown)}
          >
            <SelectTrigger size="sm" className="w-auto font-semibold">
              <SelectValue placeholder="Breakdown" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="branch">By branch</SelectItem>
              <SelectItem value="product">By product</SelectItem>
              <SelectItem value="method">By payment method</SelectItem>
              <SelectItem value="staff">By staff</SelectItem>
            </SelectContent>
          </Select>

          {/* Recompute Cache button */}
          {onRebuildReport && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isRebuilding}
              onClick={() => onRebuildReport()}
            >
              <RefreshCw className={cn("size-3.5 text-muted", isRebuilding && "animate-spin")} />
              <span>{isRebuilding ? "Recomputing..." : "Recompute Cache"}</span>
            </Button>
          )}

          {/* Export CSV button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isExportingCsv}
            onClick={handleExport}
          >
            <Download className="size-3.5 text-muted" />
            <span>{isExportingCsv ? "Exporting..." : "Export CSV"}</span>
          </Button>
        </div>
      </div>

      {/* Period: same date control as the dashboard home. Presets the server resolves go as range_preset, anything else as custom dates */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          <Calendar className="size-3.5 text-muted" aria-hidden="true" />
          <DatePicker
            mode="range"
            size="sm"
            value={pickerValue}
            maxDate={maxDate}
            placeholder="Pick a date range"
            onChange={(value) => onDateRangeChange?.(typeof value === "object" ? value : undefined)}
            onPresetSelect={(key) => setPreset(toServerRangePreset(key))}
          />
        </div>

        {preset === "custom" && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Layers className="size-3.5 text-muted" aria-hidden="true" />
            <span>Group:</span>
            <Select
              value={groupBy}
              items={GROUP_BY_OPTIONS}
              onValueChange={(val) => val && onGroupByChange?.(val as TReportGroupBy)}
            >
              <SelectTrigger size="sm" className="w-auto font-semibold" aria-label="Group by">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GROUP_BY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Key Metric Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Gross Sales"
          tone="ember"
          value={formatPrice(totalRevenueMinor)}
          subtext={`Gross takings for ${PRESET_LABELS[preset].toLowerCase()}`}
        />
        <KpiCard
          title="Total Orders"
          tone="green"
          value={totalOrders.toLocaleString()}
          subtext={`Completed orders for ${PRESET_LABELS[preset].toLowerCase()}`}
        />
        <KpiCard
          title="Average Basket"
          tone="mint"
          value={formatPrice(avgBasketMinor)}
          subtext="Per completed receipt"
        />
        <KpiCard
          title="Breakdown Groups"
          tone="sand"
          value={activeData.length.toString()}
          subtext="Active data points"
        />
      </div>

      {/* Main Chart Section: Horizontal Bar Chart */}
      <Card className="p-4 sm:p-6">
        <div className="flex items-center justify-between pb-4">
          <h2 className="font-heading text-base font-semibold text-ink">
            Sales by {breakdown === "branch" ? "branch" : breakdown === "product" ? "product" : breakdown === "method" ? "payment method" : "staff member"}
          </h2>
          <span className="text-xs font-semibold text-muted">
            {PRESET_LABELS[preset]}
          </span>
        </div>

        <div className="h-64 w-full">
          {activeData.length === 0 ? (
            <div className="flex h-full w-full flex-col items-center justify-center text-center text-xs text-muted">
              No sales data recorded for this breakdown in the selected period.
            </div>
          ) : (
            (() => {
              const maxRevenue = Math.max(...activeData.map((d) => d.amountMinor), 0);
              const symbol = currencySymbol(currency);
              const formatXAxisTick = (v: number) =>
                v === 0 ? `${symbol}0` : `${symbol}${formatCompactNumber(minorToMajor(v, exponent), maxRevenue < 1000 * 10 ** exponent ? 0 : 1)}`;
              const formatYAxisTick = (name: string) => {
                if (!name) return "";
                const limit = isMobile ? 12 : 22;
                return name.length > limit ? `${name.slice(0, limit - 1)}…` : name;
              };

              return (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={activeData}
                    margin={{
                      top: 10,
                      right: isMobile ? 12 : 30,
                      left: isMobile ? 0 : 15,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0eee9" />
                    <XAxis
                      type="number"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: isMobile ? 10 : 11, fill: "#8b8f96" }}
                      tickFormatter={formatXAxisTick}
                      domain={[0, (dataMax: number) => Math.max(dataMax, 10 * 10 ** exponent)]}
                      tickCount={isMobile ? 3 : 5}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: isMobile ? 11 : 12, fill: "#10251b" }}
                      width={isMobile ? 85 : 140}
                      tickFormatter={formatYAxisTick}
                    />
                    <Tooltip
                      formatter={(value: unknown) => [formatPrice(Number(value)), "Revenue"]}
                      contentStyle={{
                        borderRadius: "1rem",
                        border: "1.5px solid #d9d5ce",
                        boxShadow: "3px 3px 0 #10251b",
                        fontFamily: "var(--font-sans)",
                      }}
                    />
                    <Bar dataKey="amountMinor" radius={[0, 8, 8, 0]}>
                      {activeData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              );
            })()
          )}
        </div>
      </Card>

      {/* Breakdown Detailed Table with Pagination */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-heading text-base font-semibold text-ink">
            Breakdown Details
          </h3>
        </div>
        <DataTable
          columns={breakdownColumns}
          data={activeData}
          pageSize={10}
          pageSizeOptions={[10, 25, 50]}
          emptyTitle="No breakdown entries found"
          emptyDescription="There are no records for the selected period and breakdown dimension."
        />
      </div>
    </div>
  );
}
