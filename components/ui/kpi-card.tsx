import * as React from "react"
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const TONES = {
  ember: "bg-(--lp-ember) text-(--lp-ember-ink)",
  green: "bg-(--lp-green) text-(--lp-green-ink)",
  mint: "bg-(--lp-mint) text-(--lp-mint-ink)",
  sand: "bg-(--lp-black) text-(--lp-black-ink)",
  surface: "bg-(--lp-surface) text-(--lp-ink)",
} as const

export interface KpiCardProps extends React.ComponentProps<"div"> {
  title: string
  value: React.ReactNode
  trendPct?: number
  trendLabel?: string
  subtext?: React.ReactNode
  icon?: LucideIcon | React.ComponentType<{ className?: string }>
  variant?: "default" | "forest"
  tone?: "ember" | "green" | "mint" | "sand" | "surface"
}

export function KpiCard({
  title,
  value,
  trendPct,
  trendLabel = "vs previous",
  subtext,
  icon: Icon,
  variant = "default",
  tone,
  className,
  ...props
}: KpiCardProps) {
  const isPositive = (trendPct ?? 0) >= 0
  const resolved = tone ?? (variant === "forest" ? "ember" : "surface")

  return (
    <div
      data-slot="kpi-card"
      data-variant={variant}
      className={cn(
        "relative isolate flex min-h-32 flex-col justify-between overflow-hidden rounded-[1.25rem] p-5",
        TONES[resolved],
        className
      )}
      {...props}
    >
      <div>
        <div className="text-sm font-medium opacity-80">{title}</div>
        <div className="lp-display mt-2 text-[clamp(1.5rem,2.2vw,2rem)]">{value}</div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 flex-wrap">
        {trendPct !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full bg-(--lp-ink)/10 px-2 py-0.5 text-xs font-semibold",
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="size-3.5" aria-hidden="true" />
            )}
            {Math.abs(trendPct)}%
          </span>
        )}
        {trendLabel && trendPct !== undefined && (
          <span
            className={cn(
              "text-xs opacity-80"
            )}
          >
            {trendLabel}
          </span>
        )}
        {subtext && (
          <span className="text-xs opacity-80 flex items-center gap-1">
            {Icon && <Icon className="size-4" />}
            {subtext}
          </span>
        )}
      </div>
    </div>
  )
}
