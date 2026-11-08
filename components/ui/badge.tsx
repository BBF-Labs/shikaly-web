import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium [&_svg]:pointer-events-none [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-(--lp-raise,var(--bg-2)) text-(--lp-ink,var(--ink))",
        secondary: "bg-(--lp-raise,var(--bg-2)) text-(--lp-ink,var(--ink))",
        outline: "bg-(--lp-surface,var(--card)) text-(--lp-ink,var(--ink))",
        destructive:
          "bg-destructive/10 text-destructive dark:bg-destructive/20",
        warning:
          "bg-warning/15 text-warning dark:bg-warning/25",
        success:
          "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
        info: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",
        violet:
          "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400",
        forest:
          "bg-(--lp-mint,var(--mint)) text-(--lp-mint-ink,var(--mint-ink))",
        muted: "bg-(--lp-raise,var(--bg-2)) text-(--lp-muted,var(--muted))",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, className }))}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
