import Link from "next/link";

import { cn } from "@/lib/utils";

import { DeltaChip } from "./delta-chip";
import { Sparkline } from "./sparkline";

const TONES = {
  ember: "bg-(--lp-ember) text-(--lp-ember-ink)",
  green: "bg-(--lp-green) text-(--lp-green-ink)",
  mint: "bg-(--lp-mint) text-(--lp-mint-ink)",
  sand: "bg-(--lp-black) text-(--lp-black-ink)",
  surface: "bg-(--lp-surface) text-(--lp-ink)",
} as const;

export interface StatTileProps {
  title: string;
  value: React.ReactNode;
  /** Percent change against the previous period. Omit for a tile with no comparison. */
  change?: number | null;
  against?: string;
  trend?: number[];
  note?: React.ReactNode;
  /** The exact figure, shown on hover when `value` is shortened. */
  fullValue?: string;
  tone?: keyof typeof TONES;
  href?: string;
  className?: string;
}

/** One headline number: a coloured tile with the value, its change since last time and a small trend. */
export function StatTile({ title, value, fullValue, change, against, trend, note, tone = "surface", href, className }: StatTileProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-base font-medium opacity-80">{title}</p>
        {change !== undefined && <DeltaChip change={change} against={against} />}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p title={fullValue} className="whitespace-nowrap text-[clamp(1.25rem,11cqi,2.75rem)] leading-none font-semibold tracking-[-0.03em] tabular-nums">{value}</p>
          {note && <p className="mt-2 text-sm opacity-80">{note}</p>}
        </div>
        {trend && trend.length > 1 && <Sparkline values={trend} label={`${title} trend`} />}
      </div>
    </>
  );
  const classes = cn("@container flex min-h-36 min-w-0 flex-col justify-between gap-4 rounded-[1.25rem] p-5 text-left", TONES[tone], className);
  return href ? (
    <Link href={href} className={cn(classes, "outline-none transition-[filter,transform] duration-150 hover:brightness-[1.03] active:scale-[0.99] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30")}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}
