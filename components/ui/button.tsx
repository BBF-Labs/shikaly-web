import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import LinkPrimitive from "next/link"

import { ArrowRight, LoaderCircle } from "lucide-react"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition-[transform,background-color,color,box-shadow] duration-150 ease-out outline-none select-none cursor-pointer focus-visible:ring-4 focus-visible:ring-(--lp-ink,var(--accent))/30 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 disabled:transform-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-(--lp-ink,var(--green-3)) text-(--lp-bg,#fff) hover:opacity-90",
        forest: "bg-(--lp-ink,#0F5132) text-(--lp-bg,#fff) hover:opacity-90",
        accent: "bg-(--lp-ember,var(--accent)) text-(--lp-ember-ink,var(--ink)) hover:brightness-105",
        outline: "bg-(--lp-bg,var(--card)) text-(--lp-ink,var(--ink)) ring-1 ring-inset ring-(--lp-ink,var(--ink))/20 hover:bg-(--lp-ink,var(--ink))/10 hover:ring-(--lp-ink,var(--ink))/45",
        secondary: "bg-(--lp-raise,var(--bg-2)) text-(--lp-ink,var(--ink)) hover:brightness-95",
        ghost: "bg-transparent text-(--lp-ink,var(--ink)) hover:bg-(--lp-ink,var(--ink))/10",
        destructive: "bg-danger text-white hover:brightness-110",
        dark: "bg-(--lp-ink,var(--charcoal)) text-(--lp-bg,var(--bg)) hover:opacity-90",
        soft: "bg-(--lp-mint,var(--mint)) text-(--lp-mint-ink,var(--mint-ink)) hover:brightness-95",
        link: "text-green-3 underline-offset-4 hover:underline dark:text-foreground",
      },
      size: {
        default: "h-11 gap-2 px-5 py-2 text-sm rounded-full",
        xs: "h-7 gap-1 rounded-full px-3 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 rounded-full px-4 text-sm",
        lg: "h-12 gap-2 rounded-full px-7 text-base",
        icon: "size-11 rounded-full",
        "icon-xs": "size-7 rounded-full [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 rounded-full",
        "icon-lg": "size-12 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof buttonVariants> {
  pending?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  arrow?: boolean;
}

function Button({
  className,
  variant = "default",
  size = "default",
  pending,
  loading,
  icon,
  arrow,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isPending = pending || loading;
  return (
    <ButtonPrimitive
      data-slot="button"
      disabled={disabled || isPending}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {isPending ? (
        <LoaderCircle className="animate-spin" aria-hidden="true" />
      ) : (
        icon
      )}
      {children}
      {arrow && <ArrowRight aria-hidden="true" />}
    </ButtonPrimitive>
  )
}

/**
 * A navigating "button" — `next/link`'s `<a>` styled with the same
 * `buttonVariants`, not Base UI's `Button` with `render={<Link />}`. Base UI's
 * own docs are explicit that `Button` shouldn't wrap a link: `nativeButton`
 * only toggles whether it stamps `role="button"` + button keyboard handling
 * onto whatever `render` gives it, and forcing that onto an `<a>` throws away
 * its real link semantics (and, with `nativeButton` left at its `true`
 * default, just logs a console error instead). Use this for anything that
 * looks like a button but navigates — "Create property", "Back to
 * dashboard", etc. — and reach for `Button` only for an actual action
 * (a click handler, a form submit).
 */
export interface ButtonLinkProps
  extends React.ComponentProps<typeof LinkPrimitive>,
    VariantProps<typeof buttonVariants> {
  icon?: React.ReactNode;
  arrow?: boolean;
}

function ButtonLink({
  className,
  variant = "outline",
  size = "default",
  icon,
  arrow,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <LinkPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {icon}
      {children}
      {arrow && <ArrowRight aria-hidden="true" />}
    </LinkPrimitive>
  )
}

export { Button, ButtonLink, buttonVariants }
