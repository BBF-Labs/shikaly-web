import { cn } from "@/lib/utils";

import { Skeleton } from "@/components/loader/skeleton";

interface AuthFormSkeletonProps {
  className?: string;
  /** Number of full-width, input-height placeholder rows. Defaults to 2. */
  fieldCount?: number;
}

export function AuthFormSkeleton({
  className,
  fieldCount = 2,
}: AuthFormSkeletonProps) {
  return (
    <div className={cn("flex flex-col gap-6", className)} aria-hidden="true">
      <div className="flex flex-col items-center gap-2 text-center">
        <Skeleton className="h-8 w-56 rounded" />
        <Skeleton className="h-4 w-72 rounded" />
      </div>
      {Array.from({ length: fieldCount }, (_, index) => (
        <Skeleton key={index} className="h-11 w-full rounded-lg" />
      ))}
      <Skeleton className="h-10 w-full rounded-md" />
    </div>
  );
}
