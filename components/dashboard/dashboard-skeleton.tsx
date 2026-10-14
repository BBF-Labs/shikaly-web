import { Skeleton } from "@/components/loader";

const BLOCK = "bg-charcoal/[0.06]";

/** What the signed-in frame looks like while the session, business and branches load. */
export function DashboardSkeleton() {
  return (
    <div
      role="status"
      className="min-h-dvh bg-cream font-body lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]"
    >
      <div className="hidden lg:block lg:h-dvh lg:p-4 lg:pr-0 xl:p-5 xl:pr-0">
        <div className="flex h-full flex-col gap-3 rounded-[2rem] bg-forest p-6">
          <Skeleton className="h-7 w-28 rounded-full bg-white/15" />
          <div className="mt-8 flex flex-col gap-2">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-10 rounded-xl bg-white/10" />
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8 lg:py-7 xl:px-10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className={`h-7 w-40 rounded-full ${BLOCK}`} />
            <Skeleton className="hidden h-10 w-36 rounded-full bg-white sm:block" />
          </div>
          <Skeleton className="h-11 w-36 rounded-full bg-ember-soft" />
        </div>
        <Skeleton className={`h-9 w-64 max-w-full rounded-full ${BLOCK}`} />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-6">
            <Skeleton className="h-72 rounded-[1.75rem] bg-forest/15" />
            <Skeleton className="h-48 rounded-[1.75rem] bg-white" />
          </div>
          <Skeleton className="h-96 rounded-[1.75rem] bg-white" />
        </div>
      </div>
      <span className="sr-only">Loading your dashboard</span>
    </div>
  );
}
