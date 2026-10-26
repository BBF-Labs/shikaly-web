import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { cn } from "@/lib/utils";

import { formatDelta } from "./chart-theme";

export interface DeltaChipProps {
  /** Percent change against the previous period; null when there was nothing before. */
  change: number | null;
  /** What it was compared with, read by screen readers: "the previous 7 days". */
  against?: string;
  className?: string;
}

export function DeltaChip({ change, against = "the previous period", className }: DeltaChipProps) {
  const flat = change !== null && Math.abs(change) < 0.05;
  const Icon = flat || change === null ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full bg-(--lp-ink)/10 px-2.5 py-0.5 text-sm font-medium tabular-nums", className)}
      aria-label={change === null ? `No data for ${against}` : `${formatDelta(change)} compared with ${against}`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {change === null ? "New" : formatDelta(change)}
    </span>
  );
}
