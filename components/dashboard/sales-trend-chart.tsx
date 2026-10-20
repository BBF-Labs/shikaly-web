"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { currencySymbol, minorToMajor } from "@/lib";
import { cn } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface ISalesTrendPoint {
  label: string;
  todaySalesMinor: number;
  yesterdaySalesMinor?: number;
}

export interface SalesTrendChartProps {
  range: "today" | "yesterday" | "week" | "custom";
  data: ISalesTrendPoint[];
  className?: string;
}

export function SalesTrendChart({ range, data, className }: SalesTrendChartProps) {
  const { currency, exponent, format: formatPrice } = useBusinessCurrency();
  const isWeekly = range === "week";
  const subtitle = isWeekly ? "Daily · this week" : range === "yesterday" ? "Hourly · yesterday" : "Hourly · today vs yesterday";

  return (
    <section
      aria-labelledby="sales-trend-title"
      className={cn(
        "flex flex-col rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 id="sales-trend-title" className="font-display text-lg font-bold text-charcoal">
          Sales trend
        </h3>
        <span className="text-xs font-medium text-stone">{subtitle}</span>
      </div>

      <div className="h-64 w-full">
        {data.length === 0 || data.every((d) => d.todaySalesMinor === 0 && (!d.yesterdaySalesMinor || d.yesterdaySalesMinor === 0)) ? (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-stone/20 bg-sand/30 p-4 text-center">
            <p className="text-sm font-semibold text-charcoal">No sales recorded yet</p>
            <p className="mt-1 text-xs text-stone">Transactions recorded today will plot automatically across the timeline.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
          {isWeekly ? (
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eeece7" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#6a6e74", fontSize: 12 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#6a6e74", fontSize: 12 }}
                tickFormatter={(value) => `${currencySymbol(currency)}${minorToMajor(Number(value), exponent).toLocaleString()}`}
              />
              <Tooltip
                formatter={(val) => [formatPrice(Number(val) || 0), "Revenue"]}
                contentStyle={{
                  backgroundColor: "#fff",
                  borderRadius: "12px",
                  border: "1.5px solid #10251b",
                  boxShadow: "3px 3px 0 #10251b",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              />
              <Bar dataKey="todaySalesMinor" fill="#0b3e26" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0b3e26" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0b3e26" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eeece7" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#6a6e74", fontSize: 12 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#6a6e74", fontSize: 12 }}
                tickFormatter={(value) => `${currencySymbol(currency)}${minorToMajor(Number(value), exponent).toLocaleString()}`}
              />
              <Tooltip
                formatter={(val, name) => [
                  formatPrice(Number(val) || 0),
                  name === "todaySalesMinor" ? "Today" : "Yesterday",
                ]}
                contentStyle={{
                  backgroundColor: "#fff",
                  borderRadius: "12px",
                  border: "1.5px solid #10251b",
                  boxShadow: "3px 3px 0 #10251b",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              />
              <Area
                type="monotone"
                dataKey="todaySalesMinor"
                stroke="#0b3e26"
                strokeWidth={2.5}
                fill="url(#salesGrad)"
              />
              {data.some((d) => d.yesterdaySalesMinor !== undefined) && (
                <Area
                  type="monotone"
                  dataKey="yesterdaySalesMinor"
                  stroke="#c1c5cc"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="transparent"
                />
              )}
            </AreaChart>
          )}
        </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
