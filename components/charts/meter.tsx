import { cn } from "@/lib/utils";

export interface MeterProps {
  value: number;
  max: number;
  label: string;
  /** Text at the right: "12 of 20". */
  caption?: string;
  className?: string;
}

/** A single ratio against a limit. The fill turns to the emphasis colour when the limit is reached. */
export function Meter({ value, max, label, caption, className }: MeterProps) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const full = max > 0 && value >= max;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3 text-[0.9375rem]">
        <span className="font-medium">{label}</span>
        {caption && <span className="tabular-nums text-(--lp-muted)">{caption}</span>}
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-2.5 overflow-hidden rounded-full bg-(--lp-bg)">
        <div
          className={cn("h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]", full ? "bg-(--chart-1)" : "bg-(--lp-ink)")}
          style={{ width: `${Math.max(percent, value > 0 ? 4 : 0)}%` }}
        />
      </div>
    </div>
  );
}
