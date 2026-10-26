"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

import { ChartTooltip } from "./chart-tooltip";

export interface HeatmapProps {
  rowLabels: string[];
  colLabels: string[];
  /** values[row][col] */
  values: number[][];
  format: (value: number) => string;
  /** Names a cell for the tooltip and screen readers. */
  describe: (row: number, col: number) => string;
  ariaLabel: string;
  className?: string;
}

const STEPS = [0, 12, 28, 46, 66, 88];

function mix(value: number, max: number): string {
  if (value <= 0 || max <= 0) return "var(--lp-bg)";
  const ratio = value / max;
  const step = ratio > 0.8 ? 5 : ratio > 0.6 ? 4 : ratio > 0.4 ? 3 : ratio > 0.2 ? 2 : 1;
  return `color-mix(in srgb, var(--chart-1) ${STEPS[step]}%, var(--lp-bg))`;
}

/** Magnitude on a grid (weekday by hour). One hue, darker means more; the legend shows the steps. */
export function Heatmap({ rowLabels, colLabels, values, format, describe, ariaLabel, className }: HeatmapProps) {
  const [active, setActive] = useState<{ row: number; col: number } | null>(null);
  const max = Math.max(...values.flat(), 0);

  return (
    <div className={cn("relative", className)}>
      <div role="grid" aria-label={ariaLabel} className="flex flex-col gap-0.5" onPointerLeave={() => setActive(null)}>
        {rowLabels.map((rowLabel, row) => (
          <div key={rowLabel} role="row" className="grid items-center gap-0.5" style={{ gridTemplateColumns: `2.5rem repeat(${colLabels.length}, minmax(0, 1fr))` }}>
            <span className="pr-2 text-right text-sm text-(--lp-muted)">{rowLabel}</span>
            {colLabels.map((_, col) => {
              const value = values[row]?.[col] ?? 0;
              const isActive = active?.row === row && active.col === col;
              return (
                <button
                  key={col}
                  type="button"
                  role="gridcell"
                  aria-label={`${describe(row, col)}: ${format(value)}`}
                  onPointerEnter={() => setActive({ row, col })}
                  onFocus={() => setActive({ row, col })}
                  onBlur={() => setActive(null)}
                  className={cn(
                    "aspect-[1/1] min-h-5 cursor-default rounded-[4px] outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-(--lp-ink)",
                    active && !isActive && "opacity-70",
                  )}
                  style={{ background: mix(value, max) }}
                />
              );
            })}
          </div>
        ))}
        <div className="grid gap-0.5 pt-1" style={{ gridTemplateColumns: `2.5rem repeat(${colLabels.length}, minmax(0, 1fr))` }}>
          <span />
          {colLabels.map((label, col) => (
            <span key={label} className="text-center text-xs text-(--lp-muted)">
              {col % 3 === 0 ? label : ""}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-sm text-(--lp-muted)">
        <span>Fewer</span>
        {[0.1, 0.3, 0.5, 0.7, 0.9].map((ratio) => (
          <span key={ratio} className="h-3 w-6 rounded-[3px]" style={{ background: mix(ratio, 1) }} aria-hidden="true" />
        ))}
        <span>More</span>
      </div>

      {active && (
        <ChartTooltip
          title={describe(active.row, active.col)}
          rows={[{ label: "Sales", value: format(values[active.row]?.[active.col] ?? 0), strong: true }]}
          style={{ top: 4, right: 4 }}
        />
      )}
    </div>
  );
}
