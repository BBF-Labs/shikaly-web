"use client";

import { useMemo, useState } from "react";

import { cn } from "@/lib/utils";

import { ChartTooltip } from "./chart-tooltip";
import { GRID_COLOR, MUTED_COLOR, SURFACE_COLOR, compactNumber, niceScale } from "./chart-theme";
import { useChartWidth } from "./use-chart-width";

export interface TrendSeries {
  id: string;
  label: string;
  color: string;
  values: (number | null)[];
  /** A comparison line (the previous period): thinner, dashed, never filled. */
  dashed?: boolean;
}

export interface TrendChartProps {
  labels: string[];
  /** Longer names for the tooltip ("Sunday 25 October"). Defaults to `labels`. */
  titles?: string[];
  series: TrendSeries[];
  format: (value: number) => string;
  axisFormat?: (value: number) => string;
  height?: number;
  area?: boolean;
  ariaLabel: string;
  emptyLabel?: string;
  className?: string;
}

const MARGIN = { top: 16, bottom: 30, left: 44 };

export function TrendChart({
  labels,
  titles,
  series,
  format,
  axisFormat = compactNumber,
  height = 260,
  area = true,
  ariaLabel,
  emptyLabel = "No sales recorded yet",
  className,
}: TrendChartProps) {
  const [ref, width] = useChartWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const count = labels.length;
  const primary = series.find((item) => !item.dashed) ?? series[0];
  const right = width > 520 ? 76 : 14;
  const innerWidth = Math.max(40, width - MARGIN.left - right);
  const innerHeight = height - MARGIN.top - MARGIN.bottom;

  const allValues = series.flatMap((item) => item.values.filter((value): value is number => value !== null));
  const empty = allValues.length === 0 || allValues.every((value) => value === 0);
  const scale = useMemo(() => niceScale(Math.max(...allValues, 0)), [allValues]);

  const x = (index: number) => MARGIN.left + (count <= 1 ? innerWidth / 2 : (index / (count - 1)) * innerWidth);
  const y = (value: number) => MARGIN.top + innerHeight - (value / scale.max) * innerHeight;

  const linePath = (values: (number | null)[]) => {
    let path = "";
    let pen = false;
    values.forEach((value, index) => {
      if (value === null) {
        pen = false;
        return;
      }
      path += `${pen ? "L" : "M"}${x(index).toFixed(1)} ${y(value).toFixed(1)}`;
      pen = true;
    });
    return path;
  };

  const labelEvery = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(innerWidth / 64))));

  const move = (clientX: number, rect: DOMRect) => {
    const position = clientX - rect.left - MARGIN.left;
    const index = count <= 1 ? 0 : Math.round((position / innerWidth) * (count - 1));
    setActive(Math.min(count - 1, Math.max(0, index)));
  };

  const lastIndex = (() => {
    for (let index = count - 1; index >= 0; index -= 1) if (primary.values[index] !== null) return index;
    return count - 1;
  })();

  const drawOrder = [...series].sort((a, b) => Number(Boolean(b.dashed)) - Number(Boolean(a.dashed)));

  return (
    <div
      ref={ref}
      className={cn("relative w-full select-none outline-none", className)}
      style={{ height }}
      tabIndex={0}
      role="group"
      aria-label={`${ariaLabel}. Use the arrow keys to read each point.`}
      onFocus={() => setActive((current) => current ?? lastIndex)}
      onBlur={() => setActive(null)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") setActive((current) => Math.min(count - 1, (current ?? lastIndex) + 1));
        else if (event.key === "ArrowLeft") setActive((current) => Math.max(0, (current ?? lastIndex) - 1));
        else if (event.key === "Escape") setActive(null);
        else return;
        event.preventDefault();
      }}
    >
      {empty ? (
        <div className="flex h-full flex-col items-center justify-center rounded-[1rem] bg-(--lp-bg) text-center">
          <p className="text-lg font-semibold">{emptyLabel}</p>
          <p className="mt-1 text-sm text-(--lp-muted)">It will fill in as soon as a sale is rung up.</p>
        </div>
      ) : (
        <>
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="block overflow-visible"
            aria-hidden="true"
            onPointerMove={(event) => move(event.clientX, event.currentTarget.getBoundingClientRect())}
            onPointerLeave={() => setActive(null)}
          >
            {scale.ticks.map((tick) => (
              <g key={tick}>
                <line x1={MARGIN.left} x2={MARGIN.left + innerWidth} y1={y(tick)} y2={y(tick)} stroke={GRID_COLOR} strokeWidth={1} />
                <text x={MARGIN.left - 10} y={y(tick)} dy="0.32em" textAnchor="end" fontSize={12} fill={MUTED_COLOR}>
                  {axisFormat(tick)}
                </text>
              </g>
            ))}

            {labels.map((label, index) =>
              index % labelEvery === 0 || index === count - 1 ? (
                <text key={`${label}-${index}`} x={x(index)} y={height - 8} textAnchor="middle" fontSize={12} fill={MUTED_COLOR}>
                  {label}
                </text>
              ) : null,
            )}

            <g className="[clip-path:inset(0_0_0_0)] transition-[clip-path] duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:starting:[clip-path:inset(0_100%_0_0)]">
              {area && primary && (
                <path
                  d={`${linePath(primary.values)}L${x(count - 1).toFixed(1)} ${y(0)}L${x(0).toFixed(1)} ${y(0)}Z`}
                  fill={primary.color}
                  fillOpacity={0.14}
                />
              )}
              {drawOrder.map((item) => (
                <path
                  key={item.id}
                  d={linePath(item.values)}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={item.dashed ? 2 : 2.5}
                  strokeDasharray={item.dashed ? "5 5" : undefined}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={item.dashed ? 0.7 : 1}
                />
              ))}
            </g>

            {count === 1 &&
              series.map((item) => (item.values[0] !== null ? <circle key={item.id} cx={x(0)} cy={y(item.values[0] as number)} r={5} fill={item.color} /> : null))}

            {right > 20 && primary.values[lastIndex] !== null && active === null && (
              <g>
                <circle cx={x(lastIndex)} cy={y(primary.values[lastIndex] as number)} r={5} fill={primary.color} stroke={SURFACE_COLOR} strokeWidth={2} />
                <text x={x(lastIndex) + 12} y={y(primary.values[lastIndex] as number)} dy="0.32em" fontSize={13} fontWeight={600} fill="var(--lp-ink)">
                  {axisFormat(primary.values[lastIndex] as number)}
                </text>
              </g>
            )}

            {active !== null && (
              <g>
                <line x1={x(active)} x2={x(active)} y1={MARGIN.top} y2={MARGIN.top + innerHeight} stroke="var(--lp-ink)" strokeWidth={1.5} />
                {series.map((item) =>
                  item.values[active] !== null ? (
                    <circle key={item.id} cx={x(active)} cy={y(item.values[active] as number)} r={5.5} fill={item.color} stroke={SURFACE_COLOR} strokeWidth={2} />
                  ) : null,
                )}
              </g>
            )}
          </svg>

          {active !== null && (
            <ChartTooltip
              title={titles?.[active] ?? labels[active]}
              rows={series.map((item) => ({
                label: item.label,
                value: item.values[active] === null ? "—" : format(item.values[active] as number),
                color: item.color,
                dashed: item.dashed,
                strong: !item.dashed,
              }))}
              style={{
                top: MARGIN.top,
                left: x(active) + (x(active) > width * 0.55 ? -12 : 12),
                transform: x(active) > width * 0.55 ? "translateX(-100%)" : undefined,
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
