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
          "bg-(--lp-mint,var(--mint)) text-(--lp-mint-ink,var(--mint-ink))",
        info: "bg-(--lp-green,var(--mint)) text-(--lp-green-ink,var(--mint-ink))",
        violet:
          "bg-(--lp-black,var(--bg-2)) text-(--lp-black-ink,var(--ink))",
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
