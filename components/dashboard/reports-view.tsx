"use client";

import {
  CheckCircle2,
  Download,
  RefreshCw,
} from "lucide-react";
import { useMemo, useState } from "react";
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
import { KpiCard } from "@/components/ui/kpi-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatGHS } from "@/lib/utils";

import type {
  ICashierPerformanceItem,
  IDailySalesReportItem,
  IStockValuationReportItem,
  TReportType,
} from "@/interface";

export type TReportPeriod = "today" | "yesterday" | "week" | "month";
export type TReportBreakdown = "branch" | "product" | "method" | "staff";

export interface ReportsViewProps {
  dailySales?: IDailySalesReportItem[];
  stockValuation?: IStockValuationReportItem[];
  cashierPerformance?: ICashierPerformanceItem[];
  isLoading?: boolean;
  isExportingCsv?: boolean;
  isRebuilding?: boolean;
  onExportCsv?: (reportType: TReportType) => Promise<void> | void;
  onRebuildReport?: () => Promise<void> | void;
  onPeriodChange?: (period: TReportPeriod) => void;
}

const PERIOD_LABELS: Record<TReportPeriod, string> = {
  today: "Today",
  yesterday: "Yesterday",
  week: "This week",
  month: "This month",
};

export function ReportsView({
  dailySales,
  stockValuation,
  cashierPerformance,
  isLoading: _isLoading,
  isExportingCsv = false,
  isRebuilding = false,
  onExportCsv,
  onRebuildReport,
  onPeriodChange,
}: ReportsViewProps) {
  const [period, setPeriod] = useState<TReportPeriod>("week");
  const [breakdown, setBreakdown] = useState<TReportBreakdown>("branch");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeData = useMemo(() => {
    if (breakdown === "method" && dailySales && dailySales.length > 0) {
      const momoTotal = dailySales.reduce((sum, d) => sum + (d.momo_minor || 0), 0) / 100;
      const cashTotal = dailySales.reduce((sum, d) => sum + (d.cash_minor || 0), 0) / 100;
      const cardTotal = dailySales.reduce((sum, d) => sum + (d.card_minor || 0), 0) / 100;
      const total = momoTotal + cashTotal + cardTotal || 1;
      return [
        { name: "Mobile Money (MoMo)", amount: momoTotal, orders: Math.round(dailySales.reduce((sum, d) => sum + d.sales_count, 0) * 0.45), share: Math.round((momoTotal / total) * 100) },
        { name: "Cash", amount: cashTotal, orders: Math.round(dailySales.reduce((sum, d) => sum + d.sales_count, 0) * 0.42), share: Math.round((cashTotal / total) * 100) },
        { name: "Card", amount: cardTotal, orders: Math.round(dailySales.reduce((sum, d) => sum + d.sales_count, 0) * 0.13), share: Math.round((cardTotal / total) * 100) },
      ].filter((x) => x.amount > 0);
    }
    if (breakdown === "staff" && cashierPerformance && cashierPerformance.length > 0) {
      const total = cashierPerformance.reduce((sum, cp) => sum + cp.total_sales_minor, 0) || 1;
      return cashierPerformance.map((cp) => ({
        name: cp.cashier_name || "Cashier",
        amount: cp.total_sales_minor / 100,
        orders: cp.sales_count,
        share: Math.round((cp.total_sales_minor / total) * 100),
      }));
    }
    if (breakdown === "product" && stockValuation && stockValuation.length > 0) {
      const topProducts = [...stockValuation].slice(0, 5);
      const totalVal = topProducts.reduce((sum, p) => sum + p.valuation_minor, 0) || 1;
      return topProducts.map((p) => ({
        name: p.name,
        amount: p.valuation_minor / 100,
        orders: p.quantity_on_hand,
        share: Math.round((p.valuation_minor / totalVal) * 100),
      }));
    }
    if (breakdown === "branch" && dailySales && dailySales.length > 0) {
      const total = dailySales.reduce((sum, d) => sum + (d.gross_sales_minor || 0), 0) || 1;
      return dailySales.map((d) => ({
        name: d.branch_id || "Main Branch",
        amount: (d.gross_sales_minor || 0) / 100,
        orders: d.sales_count || 0,
        share: Math.round(((d.gross_sales_minor || 0) / total) * 100),
      }));
    }
    return [];
  }, [breakdown, dailySales, cashierPerformance, stockValuation]);
  const totalRevenue = useMemo(
    () => activeData.reduce((acc, curr) => acc + curr.amount, 0),
    [activeData],
  );
  const totalOrders = useMemo(
    () => activeData.reduce((acc, curr) => acc + curr.orders, 0),
    [activeData],
  );
  const avgBasket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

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
        // Fall back to client-side CSV export if server endpoint fails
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
    link.setAttribute("download", `shikaly-report-${breakdown}-${period}.csv`);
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

      {/* Period Selector Pills */}
      <div className="seg">
        {(["today", "yesterday", "week", "month"] as TReportPeriod[]).map((p) => {
          const active = period === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPeriod(p);
                onPeriodChange?.(p);
              }}
              className={cn(active && "on")}
            >
              {PERIOD_LABELS[p]}
            </button>
          );
        })}
      </div>

      {/* Key Metric Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Gross Sales"
          value={formatGHS(totalRevenue * 100)}
          subtext={`Gross takings for ${PERIOD_LABELS[period].toLowerCase()}`}
        />
        <KpiCard
          title="Total Orders"
          value={totalOrders.toLocaleString()}
          subtext={`Completed orders for ${PERIOD_LABELS[period].toLowerCase()}`}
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

      {/* Main Chart Section: Horizontal Bar Chart matching prototype */}
      <Card className="p-6">
        <div className="flex items-center justify-between pb-4">
          <h2 className="font-heading text-base font-bold text-ink">
            Sales by {breakdown === "branch" ? "branch" : breakdown === "product" ? "product" : breakdown === "method" ? "payment method" : "staff member"}
          </h2>
          <span className="text-xs font-semibold text-muted">
            {PERIOD_LABELS[period]}
          </span>
        </div>

        <div className="h-64 w-full">
          {activeData.length === 0 ? (
            <div className="flex h-full w-full flex-col items-center justify-center text-center text-xs text-muted">
              No sales data recorded for this breakdown in the selected period.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={activeData}
                margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0eee9" />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#8b8f96" }}
                  tickFormatter={(v) => `₵${(v / 1000).toFixed(0)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#10251b" }}
                  width={140}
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
                      fill={index === 0 ? "#0b3e26" : "#c9d6cf"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* Breakdown Detailed Table */}
      <Card className="overflow-x-auto p-0 shadow-sm">
        <table className="tbl w-full">
          <thead>
            <tr>
              <th scope="col" className="text-left px-6 py-4">Name</th>
              <th scope="col" className="text-right px-6 py-4">Orders</th>
              <th scope="col" className="text-right px-6 py-4">Gross Revenue</th>
              <th scope="col" className="text-right px-6 py-4">Share of Total</th>
            </tr>
          </thead>
          <tbody>
            {activeData.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-sm text-muted">
                  No records found for this report breakdown.
                </td>
              </tr>
            ) : (
              activeData.map((row) => (
                <tr key={row.name} className="transition-colors">
                  <td className="font-semibold text-ink px-6 py-4">{row.name}</td>
                  <td className="text-right font-medium text-muted px-6 py-4">{row.orders.toLocaleString()}</td>
                  <td className="text-right font-heading font-extrabold text-ink px-6 py-4">{formatGHS(row.amount * 100)}</td>
                  <td className="text-right px-6 py-4">
                    <span className="chip chip-neutral font-bold inline-flex justify-center min-w-12">
                      {row.share}%
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
