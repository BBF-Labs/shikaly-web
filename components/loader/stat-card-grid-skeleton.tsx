import { cn } from "@/lib/utils";

import { Skeleton } from "@/components/loader/skeleton";

interface StatCardSkeletonProps {
  className?: string;
  appearance?: "default" | "featured";
}

/** Placeholder matching `StatCard`'s layout — label, big value, delta line, footer link row. */
function StatCardSkeleton({
  className,
  appearance = "default",
}: StatCardSkeletonProps) {
  if (appearance === "featured") {
    return (
      <div
        data-slot="stat-card-skeleton"
        aria-hidden="true"
        className={cn(
          "flex min-h-52 flex-col rounded-3xl border border-border bg-card p-5 shadow-xs",
          className,
        )}
      >
        <Skeleton className="size-12 rounded-full" />
        <div className="mt-auto space-y-2 pt-8">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
    );
  }

  return (
    <div
      data-slot="stat-card-skeleton"
      aria-hidden="true"
      className={cn(
        "flex flex-col overflow-hidden rounded-[10px] border border-border bg-card shadow-xs",
        className,
      )}
    >
      <div className="flex flex-col gap-3 p-5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="mt-auto border-t border-border px-5 py-4">
        <Skeleton className="h-4 w-24" />
      </div>
    </div>
  );
}

interface StatCardGridSkeletonProps {
  className?: string;
  /** Number of placeholder cards. Defaults to 7 to match the executive dashboard's grid. */
  count?: number;
  appearance?: "default" | "featured";
}

/** Grid of `StatCardSkeleton`s, laid out exactly like `StatCardGrid`. */
export function StatCardGridSkeleton({
  className,
  count = 7,
  appearance = "default",
}: StatCardGridSkeletonProps) {
  return (
    <div
      data-slot="stat-card-grid-skeleton"
      className={cn("grid grid-cols-1 gap-4", className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <StatCardSkeleton key={index} appearance={appearance} />
      ))}
    </div>
  );
}
