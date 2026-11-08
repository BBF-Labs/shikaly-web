import { cn } from "@/lib/utils";

export interface ChartTooltipRow {
  label: string;
  value: string;
  color?: string;
  strong?: boolean;
  dashed?: boolean;
}

export interface ChartTooltipProps {
  title: string;
  rows: ChartTooltipRow[];
  footer?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** The one tooltip every chart uses: a dark card with a title, a swatch row per series and an optional footer line. */
export function ChartTooltip({ title, rows, footer, className, style }: ChartTooltipProps) {
  return (
    <div
      role="status"
      style={style}
      className={cn(
        "pointer-events-none absolute z-10 min-w-44 max-w-64 rounded-[1rem] bg-(--lp-ink) p-3 text-(--lp-bg) animate-in fade-in-0 duration-100",
        className,
      )}
    >
      <p className="text-sm font-semibold">{title}</p>
      <dl className="mt-1.5 flex flex-col gap-1 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-5">
            <dt className="flex items-center gap-2 opacity-80">
              {row.color && (
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 rounded-full ring-2 ring-(--lp-bg)/30"
                  style={{ background: row.dashed ? "transparent" : row.color, border: row.dashed ? `2px dashed ${row.color}` : undefined }}
                />
              )}
              {row.label}
            </dt>
            <dd className={cn("tabular-nums", row.strong && "font-semibold")}>{row.value}</dd>
          </div>
        ))}
      </dl>
      {footer && <p className="mt-2 text-xs opacity-70">{footer}</p>}
    </div>
  );
}
