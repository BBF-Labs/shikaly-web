"use client";

import { Rows3, ChartColumn } from "lucide-react";
import { useId, useState } from "react";

import { cn } from "@/lib/utils";

export interface ChartLegendItem {
  label: string;
  color: string;
  dashed?: boolean;
}

export interface ChartTableData {
  columns: string[];
  rows: (string | number)[][];
}

export interface ChartCardProps {
  title: string;
  subtitle?: React.ReactNode;
  /** Controls on the right of the header: a series switch, a range note. */
  actions?: React.ReactNode;
  legend?: ChartLegendItem[];
  /** When given, a "Table" toggle shows the same numbers as text. */
  table?: ChartTableData;
  /** Optional headline above the plot (the number the chart is about). */
  headline?: React.ReactNode;
  tone?: "surface" | "sand";
  className?: string;
  children: React.ReactNode;
}

export function ChartLegend({ items }: { items: ChartLegendItem[] }) {
  if (items.length < 2) return null;
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" aria-label="Legend">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-5 rounded-full"
            style={{ background: item.dashed ? "transparent" : item.color, borderTop: item.dashed ? `2px dashed ${item.color}` : undefined, height: item.dashed ? 0 : undefined }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export function ChartCard({ title, subtitle, actions, legend, table, headline, tone = "surface", className, children }: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-[1.25rem] p-5 sm:p-6",
        tone === "sand" ? "bg-(--lp-black) text-(--lp-black-ink)" : "bg-(--lp-surface) text-(--lp-ink)",
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h3 id={headingId} className="text-base font-medium text-(--lp-muted)">
            {title}
          </h3>
          {headline && <div className="mt-1">{headline}</div>}
          {subtitle && <p className="mt-1 text-sm text-(--lp-muted)">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          {table && (
            <button
              type="button"
              aria-pressed={showTable}
              onClick={() => setShowTable((current) => !current)}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-(--lp-bg) px-3.5 text-sm font-medium outline-none transition-[background-color,transform] duration-150 hover:bg-(--lp-raise) active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
            >
              {showTable ? <ChartColumn className="size-4" aria-hidden="true" /> : <Rows3 className="size-4" aria-hidden="true" />}
              {showTable ? "Chart" : "Table"}
            </button>
          )}
        </div>
      </header>

      {legend && <ChartLegend items={legend} />}

      {table && showTable ? (
        <div className="max-h-72 overflow-auto rounded-[1rem] bg-(--lp-bg)">
          <table className="w-full text-left text-[0.9375rem]">
            <thead>
              <tr>
                {table.columns.map((column) => (
                  <th key={column} className="sticky top-0 bg-(--lp-bg) px-3 py-2.5 text-sm font-medium text-(--lp-muted)">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, index) => (
                <tr key={index} className="hover:bg-(--lp-surface)">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className={cn("px-3 py-2 tabular-nums", cellIndex > 0 && "text-right")}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </section>
  );
}
