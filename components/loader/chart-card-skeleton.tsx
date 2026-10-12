import { cn } from "@/lib/utils";

import { Skeleton } from "@/components/loader/skeleton";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

interface ChartCardSkeletonProps {
  className?: string;
}

/**
 * Placeholder matching the chart-card family's shape — title/description, an
 * insight line, a chart-sized block, and a footer link — built on the real
 * `Card`/`CardHeader`/`CardContent`/`CardFooter` primitives so its padding
 * and spacing always match theirs exactly. Stands in for any card in
 * `components/dashboard/charts/` or `SegmentedBarCard` while data/auth isn't
 * ready yet.
 */
export function ChartCardSkeleton({ className }: ChartCardSkeletonProps) {
  return (
    <Card size="sm" aria-hidden="true" className={cn(className)}>
      <CardHeader>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-56" />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <Skeleton className="h-3 w-full max-w-sm" />
        <Skeleton className="h-full min-h-32 flex-1" />
      </CardContent>
      <CardFooter className="border-t border-border">
        <Skeleton className="h-4 w-28" />
      </CardFooter>
    </Card>
  );
}
