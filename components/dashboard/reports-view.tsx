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
import { DatePicker, type DateRangeValue } from "@/components/ui/date-picker";
import { KpiCard } from "@/components/ui/kpi-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDayISO, presetDateRange, toPickerPresetKey, toServerRangePreset } from "@/lib";
import { cn, formatGHS } from "@/lib/utils";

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
  const totalRevenue = reportResponse ? (reportResponse.total_sales_minor || 0) / 100 : 0;
  const totalOrders = reportResponse ? (reportResponse.total_orders || 0) : 0;
  const avgBasket = reportResponse ? (reportResponse.avg_basket_minor || 0) / 100 : 0;

  const activeData = useMemo(() => {
    if (breakdown === "method") {
      if (reportResponse?.payment_methods && reportResponse.payment_methods.length > 0) {
        return reportResponse.payment_methods.map((pm) => ({
          name: METHOD_LABELS[pm.payment_method] || pm.payment_method,
          amount: (pm.sales_minor || 0) / 100,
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
            amount: (bs.sales_minor || 0) / 100,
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
        amount: (cp.total_sales_minor || 0) / 100,
        orders: cp.sales_count || 0,
        share: Math.round(((cp.total_sales_minor || 0) / totalMinor) * 100),
      }));
    }

    if (breakdown === "product" && stockValuation && stockValuation.length > 0) {
      const topProducts = [...stockValuation].slice(0, 5);
      const totalVal = topProducts.reduce((sum, p) => sum + (p.valuation_minor ?? p.total_cost_minor ?? 0), 0) || 1;
      return topProducts.map((p) => {
        const val = p.valuation_minor ?? p.total_cost_minor ?? 0;
        return {
          name: p.name,
          amount: val / 100,
          orders: p.quantity_on_hand || 0,
          share: Math.round((val / totalVal) * 100),
        };
      });
    }

    return [];
  }, [breakdown, reportResponse, cashierPerformance, stockValuation, branches]);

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
      ["Name,Orders,Revenue (GHS),Share (%)"]
        .concat(activeData.map((d) => `"${d.name}",${d.orders},${d.amount},${d.share}`))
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
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Reports</h1>
          <p className="mt-1 text-sm text-muted">Sales and performance breakdown across branches, products and staff.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Breakdown selector */}
          <Select
            value={breakdown}
            onValueChange={(val) => val && setBreakdown(val as TReportBreakdown)}
          >
            <SelectTrigger size="sm" className="w-auto font-bold">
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

      {/* Period Controls: Preset Pills & Custom Date Range Inputs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Preset Selector Pills */}
        <div className="seg">
          {(["day", "week", "month", "year", "custom"] as TRangePreset[]).map((p) => {
            const active = preset === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPreset(p)}
                className={cn(active && "on")}
              >
                {PRESET_LABELS[p]}
              </button>
            );
          })}
        </div>

        {/* One range picker: presets the server resolves go as range_preset, anything else as custom dates */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border-[1.5px] border-border bg-card p-2 shadow-[2px_2px_0_var(--ink)]">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Calendar className="size-3.5 text-ink" aria-hidden="true" />
            <span>Dates:</span>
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
              <Layers className="size-3.5 text-ink" />
              <span>Group:</span>
              <select
                value={groupBy}
                onChange={(e) => onGroupByChange?.(e.target.value as TReportGroupBy)}
                className="rounded-lg border-[1.5px] border-border bg-white px-2 py-1 text-xs font-semibold text-ink shadow-[1px_1px_0_var(--ink)] focus:outline-none focus:ring-1 focus:ring-ink"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Key Metric Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Gross Sales"
          value={formatGHS(totalRevenue * 100)}
          subtext={`Gross takings for ${PRESET_LABELS[preset].toLowerCase()}`}
        />
        <KpiCard
          title="Total Orders"
          value={totalOrders.toLocaleString()}
          subtext={`Completed orders for ${PRESET_LABELS[preset].toLowerCase()}`}
        />
        <KpiCard
          title="Average Basket"
          value={formatGHS(Math.round(avgBasket * 100))}
          subtext="Per completed receipt"
        />
        <KpiCard
          title="Breakdown Groups"
          value={activeData.length.toString()}
          subtext="Active data points"
        />
      </div>

      {/* Main Chart Section: Horizontal Bar Chart */}
      <Card className="p-4 sm:p-6">
        <div className="flex items-center justify-between pb-4">
          <h2 className="font-heading text-base font-bold text-ink">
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
              const maxRevenue = Math.max(...activeData.map((d) => d.amount), 0);
              const formatXAxisTick = (v: number) => {
                if (v === 0) return "₵0";
                if (maxRevenue < 1000) return `₵${v}`;
                if (v >= 1000000) return `₵${(v / 1000000).toFixed(1)}M`;
                if (v >= 1000) return `₵${(v / 1000).toFixed(0)}k`;
                return `₵${v}`;
              };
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
                      domain={[0, (dataMax: number) => Math.max(dataMax, 10)]}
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
                      formatter={(value: unknown) => [`GHS ${Number(value).toLocaleString()}`, "Revenue"]}
                      contentStyle={{
                        borderRadius: "1rem",
                        border: "1.5px solid #d9d5ce",
                        boxShadow: "3px 3px 0 #10251b",
                        fontFamily: "var(--font-sans)",
                      }}
                    />
                    <Bar dataKey="amount" radius={[0, 8, 8, 0]}>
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

      {/* Breakdown Detailed Table */}
      <Card className="overflow-hidden p-0">
        <div className="border-b-[1.5px] border-border bg-subtle px-6 py-4">
          <h3 className="font-heading text-sm font-bold text-ink">
            Breakdown Details
          </h3>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-b-[1.5px] border-border bg-subtle/50 hover:bg-subtle/50">
              <TableHead className="px-6 py-3 font-bold text-muted">Group Name</TableHead>
              <TableHead className="px-6 py-3 text-right font-bold text-muted">Orders / Units</TableHead>
              <TableHead className="px-6 py-3 text-right font-bold text-muted">Revenue</TableHead>
              <TableHead className="px-6 py-3 text-right font-bold text-muted">Volume Share</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activeData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="px-6 py-8 text-center text-xs text-muted">
                  No breakdown entries found.
                </TableCell>
              </TableRow>
            ) : (
              activeData.map((item, idx) => (
                <TableRow key={idx} className="transition-colors hover:bg-subtle/30">
                  <TableCell className="px-6 py-3.5 font-bold text-ink">{item.name}</TableCell>
                  <TableCell className="px-6 py-3.5 text-right font-medium text-muted">
                    {item.orders.toLocaleString()}
                  </TableCell>
                  <TableCell className="px-6 py-3.5 text-right font-bold text-ink">
                    {formatGHS(item.amount * 100)}
                  </TableCell>
                  <TableCell className="px-6 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-subtle">
                        <div
                          className="h-full rounded-full bg-mint"
                          style={{ width: `${Math.min(100, item.share)}%` }}
                        />
                      </div>
                      <span className="w-8 text-xs font-bold text-muted">{item.share}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
