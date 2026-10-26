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
        "pressable group flex w-full items-center gap-3.5 rounded-[1rem] p-4 text-left transition-[background-color,transform] duration-150 active:scale-[0.97] outline-none select-none cursor-pointer focus-visible:ring-4 focus-visible:ring-(--lp-ink,var(--ink))/30",
        selected
          ? "bg-(--lp-surface,var(--card)) ring-2 ring-(--lp-ink,var(--ink))"
          : "bg-(--lp-surface,var(--card)) hover:bg-(--lp-raise,var(--bg-2))",
        className
      )}
      {...props}
    >
      {icon && (
        <div
          className={cn(
            "size-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
            selected
              ? "bg-(--lp-mint,var(--mint)) text-(--lp-mint-ink,var(--mint-ink))"
              : "bg-(--lp-raise,var(--bg-2)) text-(--lp-muted,var(--muted))"
          )}
        >
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <b className="text-[0.9375rem] font-semibold text-(--lp-ink,var(--ink)) block truncate">
            {title}
          </b>
          {badge}
        </div>
        {description && (
          <span className="block text-sm text-(--lp-muted,var(--muted)) mt-0.5 truncate">
            {description}
          </span>
        )}
      </div>
    </button>
  )
}
