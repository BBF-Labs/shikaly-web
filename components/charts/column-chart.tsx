"use client";

import { useMemo, useState } from "react";

import { cn } from "@/lib/utils";

import { ChartTooltip } from "./chart-tooltip";
import { GRID_COLOR, MUTED_COLOR, SURFACE_COLOR, compactNumber, niceScale } from "./chart-theme";
import { useChartWidth } from "./use-chart-width";

export interface ColumnSegment {
  id: string;
  label: string;
  color: string;
  values: number[];
}

export interface ColumnChartProps {
  labels: string[];
  titles?: string[];
  /** One segment is a plain column chart; two or more stack. */
  segments: ColumnSegment[];
  format: (value: number) => string;
  axisFormat?: (value: number) => string;
  height?: number;
  /** The index drawn in the emphasis colour when the chart has a single segment. */
  highlightIndex?: number | null;
  ariaLabel: string;
  emptyLabel?: string;
  className?: string;
}

const MARGIN = { top: 22, bottom: 30, left: 44, right: 8 };
const GAP = 2;
const RADIUS = 6;

function topRounded(x: number, y: number, width: number, height: number): string {
  const r = Math.min(RADIUS, width / 2, height);
  return `M${x} ${y + height}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + width - r}Q${x + width} ${y} ${x + width} ${y + r}V${y + height}Z`;
}

export function ColumnChart({
  labels,
  titles,
  segments,
  format,
  axisFormat = compactNumber,
  height = 260,
  highlightIndex = null,
  ariaLabel,
  emptyLabel = "No sales recorded yet",
  className,
}: ColumnChartProps) {
  const [ref, width] = useChartWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const count = labels.length;
  const innerWidth = width - MARGIN.left - MARGIN.right;
  const innerHeight = height - MARGIN.top - MARGIN.bottom;
  const totals = labels.map((_, index) => segments.reduce((sum, segment) => sum + (segment.values[index] ?? 0), 0));
  const empty = totals.every((value) => value === 0);
  const scale = useMemo(() => niceScale(Math.max(...totals, 0)), [totals]);
  const step = innerWidth / Math.max(1, count);
  const barWidth = Math.max(8, Math.min(56, step * 0.62));
  const stacked = segments.length > 1;
  const bestIndex = totals.indexOf(Math.max(...totals));
  const y = (value: number) => MARGIN.top + innerHeight - (value / scale.max) * innerHeight;
  const labelEvery = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(innerWidth / 44))));

  return (
    <div
      ref={ref}
      className={cn("relative w-full select-none outline-none", className)}
      style={{ height }}
      tabIndex={0}
      role="group"
      aria-label={`${ariaLabel}. Use the arrow keys to read each column.`}
      onFocus={() => setActive((current) => current ?? count - 1)}
      onBlur={() => setActive(null)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") setActive((current) => Math.min(count - 1, (current ?? count - 1) + 1));
        else if (event.key === "ArrowLeft") setActive((current) => Math.max(0, (current ?? count - 1) - 1));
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
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block overflow-visible" aria-hidden="true" onPointerLeave={() => setActive(null)}>
            {scale.ticks.map((tick) => (
              <g key={tick}>
                <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} stroke={GRID_COLOR} strokeWidth={1} />
                <text x={MARGIN.left - 10} y={y(tick)} dy="0.32em" textAnchor="end" fontSize={12} fill={MUTED_COLOR}>
                  {axisFormat(tick)}
                </text>
              </g>
            ))}

            {labels.map((label, index) => {
              const cx = MARGIN.left + step * index + step / 2;
              const left = cx - barWidth / 2;
              let base = 0;
              const parts = segments
                .map((segment) => ({ segment, value: segment.values[index] ?? 0 }))
                .filter((part) => part.value > 0);
              return (
                <g
                  key={`${label}-${index}`}
                  className="origin-bottom transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:starting:scale-y-[0.05]"
                  style={{ transformBox: "fill-box", transitionDelay: `${index * 25}ms`, opacity: active === null || active === index ? 1 : 0.45 }}
                >
                  {parts.map((part, partIndex) => {
                    const top = y(base + part.value);
                    const bottom = y(base) - (partIndex > 0 ? GAP : 0);
                    const segmentHeight = Math.max(2, bottom - top);
                    const isTop = partIndex === parts.length - 1;
                    const color = stacked
                      ? part.segment.color
                      : highlightIndex === index || (highlightIndex === null && index === bestIndex)
                        ? "var(--chart-1)"
                        : "var(--lp-raise)";
                    base += part.value;
                    return isTop ? (
                      <path key={part.segment.id} d={topRounded(left, top, barWidth, segmentHeight)} fill={color} stroke={SURFACE_COLOR} strokeWidth={stacked ? 0 : 0} />
                    ) : (
                      <rect key={part.segment.id} x={left} y={top} width={barWidth} height={segmentHeight} fill={color} />
                    );
                  })}
                  {(index === bestIndex || active === index) && totals[index] > 0 && (
                    <text x={cx} y={y(totals[index]) - 8} textAnchor="middle" fontSize={12.5} fontWeight={600} fill="var(--lp-ink)">
                      {axisFormat(totals[index])}
                    </text>
                  )}
                  {(index % labelEvery === 0 || index === count - 1) && (
                    <text x={cx} y={height - 8} textAnchor="middle" fontSize={12} fill={MUTED_COLOR}>
                      {label}
                    </text>
                  )}
                  <rect
                    x={cx - step / 2}
                    y={MARGIN.top}
                    width={step}
                    height={innerHeight}
                    fill="transparent"
                    onPointerEnter={() => setActive(index)}
                    onPointerMove={() => setActive(index)}
                    onClick={() => setActive(index)}
                  />
                </g>
              );
            })}
          </svg>

          {active !== null && (
            <ChartTooltip
              title={titles?.[active] ?? labels[active]}
              rows={[
                ...segments.map((segment) => ({
                  label: segment.label,
                  value: format(segment.values[active] ?? 0),
                  color: stacked ? segment.color : undefined,
                  strong: !stacked,
                })),
                ...(stacked ? [{ label: "Total", value: format(totals[active]), strong: true }] : []),
              ]}
              footer={
                stacked && totals[active] > 0
                  ? segments
                      .filter((segment) => (segment.values[active] ?? 0) > 0)
                      .map((segment) => `${segment.label} ${Math.round(((segment.values[active] ?? 0) / totals[active]) * 100)}%`)
                      .join(" · ")
                  : undefined
              }
              style={{
                top: MARGIN.top,
                left: MARGIN.left + step * active + step / 2 + (active > count / 2 ? -barWidth / 2 - 12 : barWidth / 2 + 12),
                transform: active > count / 2 ? "translateX(-100%)" : undefined,
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
