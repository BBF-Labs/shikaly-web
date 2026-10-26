import { cn } from "@/lib/utils";

import { Skeleton } from "@/components/loader/skeleton";

interface PageHeaderSkeletonProps {
  className?: string;
}

/** Placeholder matching `PageHeader`'s exact layout (`components/layout/page-header.tsx`) — breadcrumb row, title, description, and action buttons — same padding so nothing shifts once the real one mounts. */
export function PageHeaderSkeleton({ className }: PageHeaderSkeletonProps) {
  return (
    <div
      data-slot="page-header-skeleton"
      aria-hidden="true"
      className={cn("flex flex-col gap-3 bg-(--lp-surface,var(--card)) p-4 md:p-6", className)}
    >
      <Skeleton className="h-3 w-48" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-36" />
        </div>
      </div>
    </div>
  );
}
