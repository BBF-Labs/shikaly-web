import * as React from "react"
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react"
import type { VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

import { buttonVariants } from "@/components/ui/button"

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
  /** Overrides the default `"outline"` variant — every control (prev/next and every page number, active or not) is bordered by default. */
  variant?: VariantProps<typeof buttonVariants>["variant"]
} & Pick<VariantProps<typeof buttonVariants>, "size"> &
  React.ComponentProps<"a">

/**
 * A single pagination control, styled like a `Button` but rendered as an
 * `<a>` — the canonical shadcn shape. Every table built on
 * `components/tables` paginates client-side JS state rather than a real
 * URL, so callers pass `href="#"` with an `onClick` that calls
 * `e.preventDefault()` before updating the table (see
 * `data-table-pagination.tsx`) instead of an actual destination.
 *
 * Every control — prev/next and every page number, active or not — gets
 * the bordered `outline` variant, so the whole row reads as one set of
 * equally-weighted squares. The active page additionally gets the app's
 * brand-green treatment (green border + bold green text, tinted on hover)
 * on top of that border — the same "selected" pattern the sidebar's
 * active nav item uses (`components/layout/dashboard-sidebar.tsx`), so a
 * table's own page indicator reads consistently with the rest of the
 * app's selected state.
 */
function PaginationLink({
  className,
  isActive,
  variant = "outline",
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        buttonVariants({ variant, size }),
        isActive &&
          "border-primary font-semibold text-primary hover:border-primary hover:bg-primary/10 hover:text-primary",
        className
      )}
      {...props}
    />
  )
}

function PaginationPrevious({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("gap-1 px-2.5 sm:pl-2.5", className)}
      {...props}
    >
      <ChevronLeft />
      <span className="hidden sm:block">Previous</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("gap-1 px-2.5 sm:pr-2.5", className)}
      {...props}
    >
      <span className="hidden sm:block">Next</span>
      <ChevronRight />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="pagination-ellipsis"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
