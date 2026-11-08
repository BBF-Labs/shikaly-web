"use client";

import { cn } from "@/lib/utils";

import { OTHER_COLOR } from "./chart-theme";

export interface RankedBarRow {
  id: string;
  label: string;
  value: number;
  /** Share of the total, 0 to 100. */
  share?: number;
  /** A second figure in words: "12 orders", "3% refunds". */
  detail?: string;
  /** Rows folded into "Other" are drawn in the neutral colour. */
  other?: boolean;
}

export interface RankedBarsProps {
  rows: RankedBarRow[];
  format: (value: number) => string;
  emptyLabel?: string;
  className?: string;
}

/** Magnitude across named things, largest first. The leader is the emphasis colour, the rest are quiet. */
export function RankedBars({ rows, format, emptyLabel = "Nothing to rank yet", className }: RankedBarsProps) {
  const max = Math.max(...rows.map((row) => row.value), 1);

  if (rows.length === 0) {
    return <p className="rounded-[1rem] bg-(--lp-bg) px-4 py-10 text-center text-[0.9375rem] text-(--lp-muted)">{emptyLabel}</p>;
  }

  return (
    <ol className={cn("flex flex-col gap-1.5", className)}>
      {rows.map((row, index) => (
        <li
          key={row.id}
          tabIndex={0}
          aria-label={`${row.label}: ${format(row.value)}${row.share !== undefined ? `, ${Math.round(row.share)} percent` : ""}${row.detail ? `, ${row.detail}` : ""}`}
          className="group grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] items-center gap-3 rounded-[0.75rem] px-1 py-1 outline-none transition-colors hover:bg-(--lp-bg) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto]"
        >
          <span className="truncate text-[0.9375rem] font-medium" title={row.label}>
            {row.label}
          </span>
          <span className="h-3 overflow-hidden rounded-full bg-(--lp-bg)">
            <span
              className="block h-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:starting:scale-x-[0.02]"
              style={{
                width: `${Math.max(2, (row.value / max) * 100)}%`,
                background: row.other ? OTHER_COLOR : index === 0 ? "var(--chart-1)" : "var(--lp-muted)",
                opacity: row.other || index === 0 ? 1 : 0.55,
                transitionDelay: `${index * 40}ms`,
              }}
            />
          </span>
          <span className="text-right text-[0.9375rem] tabular-nums">
            <span className="font-semibold">{format(row.value)}</span>
            {(row.share !== undefined || row.detail) && (
              <span className="ml-2 text-sm text-(--lp-muted)">{[row.share !== undefined ? `${Math.round(row.share)}%` : null, row.detail].filter(Boolean).join(" · ")}</span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}
