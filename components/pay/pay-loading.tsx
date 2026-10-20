import { PayCard } from "./pay-shell";
import { Skeleton } from "@/components/ui/skeleton";

export function PayLoading() {
  return (
    <PayCard>
      <div role="status" aria-label="Loading" className="flex flex-col gap-4">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-16 w-full rounded-[1rem]" />
        <Skeleton className="h-12 w-full rounded-[12px]" />
      </div>
    </PayCard>
  );
}
