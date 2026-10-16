import * as React from "react"
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export interface KpiCardProps extends React.ComponentProps<"div"> {
  title: string
  value: React.ReactNode
  trendPct?: number
  trendLabel?: string
  subtext?: React.ReactNode
  icon?: LucideIcon | React.ComponentType<{ className?: string }>
  variant?: "default" | "forest"
}

export function KpiCard({
  title,
  value,
  trendPct,
  trendLabel = "vs previous",
  subtext,
  icon: Icon,
  variant = "default",
  className,
  ...props
}: KpiCardProps) {
  const isForest = variant === "forest"
  const isPositive = (trendPct ?? 0) >= 0

  return (
    <div
      data-slot="kpi-card"
      data-variant={variant}
      className={cn(
        "relative isolate flex flex-col justify-between overflow-hidden rounded-[1.25rem] p-5 shadow-xs transition-all",
        isForest
          ? "bg-forest text-white shadow-[3px_3px_0_var(--color-charcoal,#10251b)]"
          : "border border-stone/20 bg-white shadow-[0_2px_8px_rgb(29_30_27/0.04)] dark:border-border dark:bg-card",
        className
      )}
      {...props}
    >
      {/* Decorative accent arc for forest cards (Image 2) */}
      {isForest && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full border-2 border-ember opacity-80"
        />
      )}

      <div>
        <div
          className={cn(
            "text-xs font-semibold tracking-wide uppercase",
            isForest ? "text-forest-muted" : "text-stone dark:text-muted-foreground"
          )}
        >
          {title}
        </div>
        <div
          className={cn(
            "mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl",
            isForest ? "text-white" : "text-charcoal dark:text-foreground"
          )}
        >
          {value}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 flex-wrap">
        {trendPct !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold",
              isPositive
                ? "bg-mint text-mint-ink"
                : "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400"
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
              "text-[0.6875rem]",
              isForest ? "text-forest-muted" : "text-stone dark:text-muted-foreground"
            )}
          >
            {trendLabel}
          </span>
        )}
        {subtext && (
          <span className="text-xs text-stone dark:text-muted-foreground flex items-center gap-1">
            {Icon && <Icon className="size-3.5 text-stone dark:text-muted-foreground" />}
            {subtext}
          </span>
        )}
      </div>
    </div>
  )
}
