import { cn } from "@/lib/utils";

import { Skeleton } from "@/components/loader/skeleton";

interface OtpFormSkeletonProps {
  className?: string;
  otpLength?: number;
}

export function OtpFormSkeleton({
  className,
  otpLength = 6,
}: OtpFormSkeletonProps) {
  return (
    <div className={cn("flex flex-col gap-6", className)} aria-hidden="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-48 rounded" />
        <Skeleton className="h-4 w-64 rounded" />
      </div>
      <Skeleton className="h-11 w-full rounded-lg" />
      <div className="flex w-full justify-between gap-2">
        {Array.from({ length: otpLength }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full max-w-16 flex-1" />
        ))}
      </div>
      <Skeleton className="h-10 w-full rounded-md" />
    </div>
  );
}
