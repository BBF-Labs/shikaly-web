"use client";

import { useState } from "react";
import { Area, AreaChart, Tooltip, XAxis, type TooltipContentProps } from "recharts";
import { ResponsiveContainer } from "recharts";

import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { cn } from "@/lib/utils";

export interface ISalesTrendPoint {
  label: string;
  dateLabel?: string;
  todaySalesMinor: number;
  yesterdaySalesMinor?: number;
  orders?: number;
}

export interface SalesTrendChartProps {
  range: "today" | "yesterday" | "week" | "custom";
  data: ISalesTrendPoint[];
  className?: string;
}

const AXIS_TICK = { fill: "var(--lp-muted)", fontSize: 13 };

function compact(minor: number): string {
  const major = minor / 100;
  if (major >= 1_000_000) return `${(major / 1_000_000).toFixed(1)}M`;
  if (major >= 1_000) return `${(major / 1_000).toFixed(major >= 10_000 ? 0 : 1)}k`;
  return Math.round(major).toLocaleString();
}

interface DetailCardProps {
  title: string;
  rows: { label: string; value: string; strong?: boolean }[];
  className?: string;
}

function DetailCard({ title, rows, className }: DetailCardProps) {
  return (
    <div
      role="status"
      className={cn(
        "pointer-events-none z-10 min-w-48 rounded-[1rem] bg-(--lp-ink) p-3.5 text-(--lp-bg) animate-in fade-in-0 duration-100",
        className,
      )}
    >
      <p className="text-sm font-semibold">{title}</p>
      <dl className="mt-2 flex flex-col gap-1 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-6">
            <dt className="opacity-70">{row.label}</dt>
            <dd className={cn("tabular-nums", row.strong && "font-semibold")}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function WeekColumns({ data }: { data: ISalesTrendPoint[] }) {
  const { format: formatPrice } = useBusinessCurrency();
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.todaySalesMinor));
  const total = data.reduce((sum, d) => sum + d.todaySalesMinor, 0);
  const average = total / Math.max(1, data.length);
  const bestIndex = data.reduce((top, d, i) => (d.todaySalesMinor > data[top].todaySalesMinor ? i : top), 0);
  const todayIndex = data.length - 1;

  return (
    <ul className="grid h-full grid-cols-7 gap-2 sm:gap-3" onMouseLeave={() => setActive(null)}>
      {data.map((point, index) => {
        const share = total > 0 ? Math.round((point.todaySalesMinor / total) * 100) : 0;
        const delta = average > 0 ? Math.round(((point.todaySalesMinor - average) / average) * 100) : 0;
        const tone =
          index === bestIndex && point.todaySalesMinor > 0
            ? "bg-(--lp-ember)"
            : index === todayIndex
              ? "bg-(--lp-ink)"
              : "bg-(--lp-raise)";
        const alignRight = index >= 4;
        return (
          <li key={point.label + index} className="relative flex min-w-0 flex-col">
            <button
              type="button"
              className="group flex h-full min-w-0 flex-col items-stretch justify-end gap-1.5 rounded-[0.75rem] outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(index)}
              aria-label={`${point.dateLabel ?? point.label}: ${formatPrice(point.todaySalesMinor)}`}
            >
              <span className="text-center text-sm font-semibold tabular-nums">
                {point.todaySalesMinor > 0 ? compact(point.todaySalesMinor) : ""}
              </span>
              <span className="flex min-h-0 flex-1 items-end">
                <span
                  className={cn(
                    "w-full origin-bottom rounded-t-[0.75rem] rounded-b-[0.375rem] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:starting:scale-y-[0.04]",
                    tone,
                    active !== null && active !== index && "opacity-50",
                  )}
                  style={{
                    height: `${Math.max(4, (point.todaySalesMinor / max) * 100)}%`,
                    transitionDelay: `${index * 30}ms`,
                  }}
                />
              </span>
              <span className={cn("text-center text-sm", index === todayIndex ? "font-semibold" : "text-(--lp-muted)")}>
                {point.label}
              </span>
            </button>
            {active === index && (
              <DetailCard
                className={cn("absolute top-2", alignRight ? "right-full mr-2" : "left-full ml-2")}
                title={point.dateLabel ?? point.label}
                rows={[
                  { label: "Sales", value: formatPrice(point.todaySalesMinor), strong: true },
                  ...(point.orders !== undefined ? [{ label: "Orders", value: String(point.orders) }] : []),
                  { label: "Share of week", value: `${share}%` },
                  { label: "Vs daily average", value: `${delta > 0 ? "+" : ""}${delta}%` },
                ]}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

function HourTooltip({ active, payload, label }: TooltipContentProps) {
  const { format: formatPrice } = useBusinessCurrency();
  if (!active || !payload?.length) return null;
  const today = Number(payload.find((p) => p.dataKey === "todaySalesMinor")?.value ?? 0);
  const yesterdayEntry = payload.find((p) => p.dataKey === "yesterdaySalesMinor");
  const yesterday = yesterdayEntry ? Number(yesterdayEntry.value ?? 0) : undefined;
  return (
    <DetailCard
      title={String(label)}
      rows={[
        { label: "Today", value: formatPrice(today), strong: true },
        ...(yesterday !== undefined
          ? [
              { label: "Yesterday", value: formatPrice(yesterday) },
              { label: "Difference", value: `${today - yesterday >= 0 ? "+" : "−"}${formatPrice(Math.abs(today - yesterday))}` },
            ]
          : []),
      ]}
    />
  );
}

export function SalesTrendChart({ range, data, className }: SalesTrendChartProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const isWeekly = range === "week";
  const subtitle = isWeekly ? "Last 7 days" : range === "yesterday" ? "Yesterday, by hour" : "Today, by hour";
  const isEmpty = data.length === 0 || data.every((d) => d.todaySalesMinor === 0 && !d.yesterdaySalesMinor);
  const total = data.reduce((sum, d) => sum + d.todaySalesMinor, 0);
  const orders = data.reduce((sum, d) => sum + (d.orders ?? 0), 0);
  const hasYesterday = !isWeekly && data.some((d) => d.yesterdaySalesMinor !== undefined);

  return (
    <section
      aria-labelledby="sales-trend-title"
      className={cn("flex flex-col rounded-[1.25rem] bg-(--lp-surface) p-5 sm:p-6", className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="sales-trend-title" className="text-base font-medium text-(--lp-muted)">
            Sales · {subtitle}
          </h3>
          <p className="lp-display mt-1 text-[clamp(1.75rem,3vw,2.25rem)]">{formatPrice(total)}</p>
          {isWeekly && orders > 0 && (
            <p className="mt-1 text-sm text-(--lp-muted)">
              {orders} {orders === 1 ? "order" : "orders"} this week
            </p>
          )}
        </div>
        {hasYesterday && (
          <span className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-5 rounded-full bg-(--lp-ink)" aria-hidden="true" />
              Today
            </span>
            <span className="flex items-center gap-2 text-(--lp-muted)">
              <span className="h-1.5 w-5 rounded-full bg-(--lp-raise)" aria-hidden="true" />
              Yesterday
            </span>
          </span>
        )}
      </div>

      <div className="mt-6 h-60 w-full">
        {isEmpty ? (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-[1rem] bg-(--lp-bg) p-4 text-center">
            <p className="text-lg font-semibold">No sales recorded yet</p>
            <p className="mt-1 text-sm text-(--lp-muted)">Sales from the last 7 days will plot here.</p>
          </div>
        ) : isWeekly ? (
          <WeekColumns data={data} />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS_TICK} minTickGap={24} />
              <Tooltip content={HourTooltip} cursor={{ stroke: "var(--lp-ink)", strokeWidth: 2 }} isAnimationActive={false} />
              {hasYesterday && (
                <Area
                  type="monotone"
                  dataKey="yesterdaySalesMinor"
                  stroke="var(--lp-raise)"
                  strokeWidth={4}
                  strokeLinecap="round"
                  fill="transparent"
                  dot={false}
                  activeDot={false}
                />
              )}
              <Area
                type="monotone"
                dataKey="todaySalesMinor"
                stroke="var(--lp-ink)"
                strokeWidth={4}
                strokeLinecap="round"
                fill="var(--lp-ember)"
                fillOpacity={0.55}
                dot={false}
                activeDot={{ r: 7, fill: "var(--lp-ink)", stroke: "var(--lp-surface)", strokeWidth: 3 }}
                animationDuration={400}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
