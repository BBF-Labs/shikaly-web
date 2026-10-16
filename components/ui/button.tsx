import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import LinkPrimitive from "next/link"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center font-bold whitespace-nowrap transition-all outline-none select-none cursor-pointer focus-visible:ring-4 focus-visible:ring-accent/30 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:transform-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-green text-white border-[1.5px] border-ink shadow-[3px_3px_0_var(--ink)] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0_var(--ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--ink)]",
        accent:
          "bg-[#f15a24] text-white border-[1.5px] border-ink shadow-[3px_3px_0_var(--ink)] hover:bg-[#ff7a45] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0_var(--ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--ink)]",
        outline:
          "border-[1.5px] border-border bg-white text-ink shadow-none hover:border-ink hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-[1px] active:translate-y-[1px]",
        secondary:
          "border-[1.5px] border-bg-3 bg-bg-2 text-ink shadow-[2px_2px_0_var(--ink)] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[3px_3px_0_var(--ink)]",
        ghost:
          "border-[1.5px] border-border bg-white text-ink shadow-none hover:border-ink hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-[1px] active:translate-y-[1px]",
        destructive:
          "border-[1.5px] border-ink bg-danger text-white shadow-[3px_3px_0_var(--ink)] hover:-translate-x-[1px] hover:-translate-y-[1px]",
        link: "text-green underline-offset-4 hover:underline shadow-none border-0",
      },
      size: {
        default: "h-10 gap-2 px-4 py-2 text-sm rounded-[12px]",
        xs: "h-7 gap-1 rounded-[8px] px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-[10px] px-3 text-xs shadow-[2px_2px_0_var(--ink)]",
        lg: "h-12 gap-2 rounded-[14px] px-6 text-base",
        icon: "size-10 rounded-[12px]",
        "icon-xs": "size-7 rounded-[8px] [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-[10px]",
        "icon-lg": "size-12 rounded-[14px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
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
function ButtonLink({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof LinkPrimitive> & VariantProps<typeof buttonVariants>) {
  return (
    <LinkPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, ButtonLink, buttonVariants }
