import { PayCard } from "./pay-shell";
import { Skeleton } from "@/components/ui/skeleton";

export function PayLoading() {
  return (
    <PayCard>
      <div role="status" aria-label="Loading" className="flex flex-col gap-4">
        <Skeleton className="h-6 w-1/2 rounded-full" />
        <Skeleton className="h-24 w-full rounded-[1.25rem]" />
        <Skeleton className="h-14 w-full rounded-full" />
      </div>
    </PayCard>
  );
}
