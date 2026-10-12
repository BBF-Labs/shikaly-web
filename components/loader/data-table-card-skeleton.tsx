import { cn } from "@/lib/utils";

import { Skeleton } from "@/components/loader/skeleton";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

interface DataTableCardSkeletonProps {
  className?: string;
  rows?: number;
  columns?: number;
}

/**
 * Placeholder matching `DataTableCard`'s shape (`components/tables/`) — a
 * compact title/description header, a full-width table body with a tinted
 * header row plus data rows, and a compact footer pagination line.
 * `SupervisorQueueTable`, or any future table built on that same engine
 * while data/auth isn't ready yet.
 */
export function DataTableCardSkeleton({
  className,
  rows = 5,
  columns = 5,
}: DataTableCardSkeletonProps) {
  return (
    <Card size="sm" aria-hidden="true" className={cn("gap-0 py-0", className)}>
      <CardHeader className="gap-1 px-4 py-4 sm:px-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-44 max-w-full" />
      </CardHeader>
      <CardContent className="flex-1 gap-0 px-0">
        <div className="overflow-hidden border-t border-border">
          <div className="flex h-9 items-center gap-4 border-b border-border bg-muted/35 px-5">
            {Array.from({ length: columns }, (_, index) => (
              <Skeleton key={index} className="h-2.5 flex-1" />
            ))}
          </div>
          {Array.from({ length: rows }, (_, rowIndex) => (
            <div
              key={rowIndex}
              className="flex min-h-10 items-center gap-4 border-b border-border px-5 py-3 last:border-b-0"
            >
              {Array.from({ length: columns }, (_, columnIndex) => (
                <Skeleton
                  key={columnIndex}
                  className={cn(
                    "h-3 flex-1",
                    columnIndex % 3 === 1 && "max-w-28",
                    columnIndex % 3 === 2 && "max-w-20",
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="justify-between border-t border-border px-4 py-3 sm:px-5">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-52 max-w-[45%]" />
      </CardFooter>
    </Card>
  );
}
