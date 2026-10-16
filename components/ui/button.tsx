import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import LinkPrimitive from "next/link"

import { ArrowRight, LoaderCircle } from "lucide-react"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center font-bold whitespace-nowrap transition-all outline-none select-none cursor-pointer focus-visible:ring-4 focus-visible:ring-accent/30 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:transform-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-green text-white border-[1.5px] border-ink shadow-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none",
        forest:
          "bg-[#0F5132] text-white border-[1.5px] border-[#072415] shadow-none hover:bg-[#0C4229] hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_#072415] active:translate-x-0 active:translate-y-0 active:shadow-none",
        accent:
          "bg-[#f15a24] text-white border-[1.5px] border-ink shadow-none hover:bg-[#ff7a45] hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none",
        outline:
          "border-[1.5px] border-border bg-white text-ink shadow-none hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:bg-card dark:text-foreground dark:border-border dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]",
        secondary:
          "border-[1.5px] border-bg-3 bg-bg-2 text-ink shadow-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none",
        ghost:
          "border-[1.5px] border-transparent bg-transparent text-ink hover:bg-stone-100/80 hover:text-ink active:bg-stone-200/70 dark:text-foreground dark:hover:bg-stone-800/60",
        destructive:
          "border-[1.5px] border-ink bg-danger text-white shadow-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none",
        dark:
          "bg-charcoal text-white border-[1.5px] border-ink shadow-none hover:bg-charcoal/90 hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none",
        soft:
          "bg-mint text-mint-ink border-[1.5px] border-mint-ink/30 shadow-none hover:bg-mint/80 hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none",
        link: "text-green underline-offset-4 hover:underline shadow-none border-0",
      },
      size: {
        default: "h-11 gap-2 px-4 py-2 text-sm rounded-[12px]",
        xs: "h-7 gap-1 rounded-[8px] px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 rounded-[10px] px-3 text-xs shadow-none",
        lg: "h-12 gap-2 rounded-[14px] px-6 text-base",
        icon: "size-11 rounded-[12px]",
        "icon-xs": "size-7 rounded-[8px] [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 rounded-[10px]",
        "icon-lg": "size-12 rounded-[14px]",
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
