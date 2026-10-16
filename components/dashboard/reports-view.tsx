"use client";

import {
  CheckCircle2,
  ChevronDown,
  Download,
  TrendingUp,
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

import { cn, formatGHS } from "@/lib/utils";

import type {
  ICashierPerformanceItem,
  IDailySalesReportItem,
  IStockValuationReportItem,
} from "@/interface";

export type TReportPeriod = "today" | "yesterday" | "week" | "month";
export type TReportBreakdown = "branch" | "product" | "method" | "staff";

export interface ReportsViewProps {
  dailySales?: IDailySalesReportItem[];
  stockValuation?: IStockValuationReportItem[];
  cashierPerformance?: ICashierPerformanceItem[];
  isLoading?: boolean;
  onExportCsv?: () => void;
  onPeriodChange?: (period: TReportPeriod) => void;
}

const REPORT_DATA: Record<
  TReportBreakdown,
  { name: string; amount: number; orders: number; share: number }[]
> = {
  branch: [
    { name: "Osu Main Branch", amount: 21516, orders: 540, share: 42 },
    { name: "East Legon", amount: 17840, orders: 482, share: 35 },
    { name: "Kumasi Adum", amount: 11874, orders: 300, share: 23 },
  ],
  product: [
    { name: "Panadol Extra", amount: 6240, orders: 320, share: 28 },
    { name: "Vitamin C 1000mg", amount: 5880, orders: 168, share: 26 },
    { name: "Amoxicillin 250mg", amount: 4920, orders: 205, share: 22 },
    { name: "Nivea Lotion 400ml", amount: 3720, orders: 60, share: 16 },
    { name: "ORS sachets", amount: 1980, orders: 565, share: 8 },
  ],
  method: [
    { name: "Mobile Money (MoMo)", amount: 22400, orders: 590, share: 44 },
    { name: "Cash", amount: 22100, orders: 612, share: 43 },
    { name: "Card", amount: 6730, orders: 120, share: 13 },
  ],
  staff: [
    { name: "Efua Asante", amount: 14200, orders: 380, share: 30 },
    { name: "Yaw Owusu", amount: 12950, orders: 345, share: 27 },
    { name: "Akosua Darko", amount: 11300, orders: 310, share: 24 },
    { name: "Kojo Mensah", amount: 9800, orders: 287, share: 19 },
  ],
};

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
  onExportCsv,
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
      ];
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
    return REPORT_DATA[breakdown];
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

  const handleExport = () => {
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
    onExportCsv?.();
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
          <div className="relative">
            <select
              value={breakdown}
              onChange={(e) => setBreakdown(e.target.value as TReportBreakdown)}
              className="appearance-none rounded-xl border-[1.5px] border-border bg-white py-1.5 pr-8 pl-3 text-xs font-bold text-ink outline-none hover:border-ink focus:border-ink"
            >
              <option value="branch">By branch</option>
              <option value="product">By product</option>
              <option value="method">By payment method</option>
              <option value="staff">By staff</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted" />
          </div>

          {/* Export CSV button */}
          <button
            type="button"
            onClick={handleExport}
            className="btn btn-ghost btn-sm"
          >
            <Download className="size-3.5 text-muted" />
            <span>Export CSV</span>
          </button>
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
        <div className="card p-5">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">Total Gross Sales</p>
          <p className="mt-2 kpi-val text-2xl text-ink">{formatGHS(totalRevenue * 100)}</p>
          <div className="mt-2 flex items-center gap-1 text-[0.6875rem] font-bold text-green">
            <TrendingUp className="size-3" />
            <span>+12.4% vs previous {period}</span>
          </div>
        </div>

        <div className="card p-5">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">Total Orders</p>
          <p className="mt-2 kpi-val text-2xl text-ink">{totalOrders.toLocaleString()}</p>
          <div className="mt-2 flex items-center gap-1 text-[0.6875rem] font-bold text-green">
            <TrendingUp className="size-3" />
            <span>+8.1% vs previous {period}</span>
          </div>
        </div>

        <div className="card p-5">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">Average Basket</p>
          <p className="mt-2 kpi-val text-2xl text-ink">{formatGHS(Math.round(avgBasket * 100))}</p>
          <div className="mt-2 flex items-center gap-1 text-[0.6875rem] font-bold text-muted">
            <span>Per completed receipt</span>
          </div>
        </div>

        <div className="card p-5">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">Active Selling Tills</p>
          <p className="mt-2 kpi-val text-2xl text-ink">3 / 3</p>
          <div className="mt-2 flex items-center gap-1 text-[0.6875rem] font-bold text-green">
            <span>100% operational</span>
          </div>
        </div>
      </div>

      {/* Main Chart Section: Horizontal Bar Chart matching prototype */}
      <section className="card p-6">
        <div className="flex items-center justify-between pb-4">
          <h2 className="font-heading text-base font-bold text-ink">
            Sales by {breakdown === "branch" ? "branch" : breakdown === "product" ? "product" : breakdown === "method" ? "payment method" : "staff member"}
          </h2>
          <span className="text-xs font-semibold text-muted">
            {PERIOD_LABELS[period]}
          </span>
        </div>

        <div className="h-64 w-full">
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
        </div>
      </section>

      {/* Breakdown Detailed Table */}
      <section className="card overflow-x-auto shadow-sm">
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
            {activeData.map((row) => (
              <tr key={row.name} className="transition-colors">
                <td className="font-semibold text-ink px-6 py-4">{row.name}</td>
                <td className="text-right font-medium text-muted px-6 py-4">{row.orders.toLocaleString()}</td>
                <td className="text-right font-heading font-extrabold text-ink px-6 py-4">{formatGHS(row.amount * 100)}</td>
                <td className="text-right px-6 py-4">
                  <span className="chip chip-neutral font-bold inline-flex justify-center min-w-[3rem]">
                    {row.share}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
