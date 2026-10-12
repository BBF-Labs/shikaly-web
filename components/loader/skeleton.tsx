import { cn } from "@/lib/utils";

/**
 * Base loading-placeholder primitive — a pulsing, rounded block. Every other
 * component in this folder composes this instead of repeating
 * `animate-pulse rounded-md bg-muted` by hand.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
}

export { Skeleton };
