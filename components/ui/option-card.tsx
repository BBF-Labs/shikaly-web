import * as React from "react"
import { cn } from "@/lib/utils"

export interface OptionCardProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  icon?: React.ReactNode
  title: string
  description?: string
  badge?: React.ReactNode
}

export function OptionCard({
  selected = false,
  icon,
  title,
  description,
  badge,
  className,
  ...props
}: OptionCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={cn(
        "pressable group flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition-all outline-none select-none cursor-pointer focus-visible:ring-4 focus-visible:ring-accent/30",
        selected
          ? "border-2 border-charcoal bg-white shadow-[3px_3px_0_#10251b] dark:border-foreground dark:bg-muted/40 dark:shadow-[3px_3px_0_#fff]"
          : "border border-stone/20 bg-stone/5 hover:border-stone/40 hover:bg-stone/10 dark:bg-muted/10 dark:border-border dark:hover:border-stone/50",
        className
      )}
      {...props}
    >
      {icon && (
        <div
          className={cn(
            "size-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
            selected
              ? "bg-stone/15 text-charcoal dark:bg-muted dark:text-foreground"
              : "bg-stone/10 text-stone dark:bg-muted/60 dark:text-muted-foreground"
          )}
        >
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <b className="text-sm font-semibold text-charcoal dark:text-foreground block truncate">
            {title}
          </b>
          {badge}
        </div>
        {description && (
          <span className="block text-xs text-stone dark:text-muted-foreground mt-0.5 truncate">
            {description}
          </span>
        )}
      </div>
    </button>
  )
}
