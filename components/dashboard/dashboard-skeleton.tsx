import { AuthShell } from "@/components/auth/auth-shell";
import { Skeleton } from "@/components/loader";

/** What the signed-in frame looks like while the session, business and branches load. */
export function DashboardSkeleton() {
  return (
    <AuthShell variant="app">
      <div role="status" className="min-h-dvh bg-(--lp-bg) font-body lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="hidden lg:block lg:h-dvh lg:p-2 lg:pr-0">
          <div className="flex h-full flex-col gap-3 rounded-[1.25rem] bg-(--lp-surface) p-5">
            <Skeleton className="h-12 rounded-[0.75rem] bg-(--lp-raise)" />
            <Skeleton className="h-11 rounded-full bg-(--lp-raise)" />
            <div className="mt-4 flex flex-col gap-2">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-10 rounded-full bg-(--lp-raise)" />
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-9 w-40 rounded-full bg-(--lp-surface)" />
            <Skeleton className="h-9 w-32 rounded-full bg-(--lp-ember)/40" />
          </div>
          <Skeleton className="h-10 w-64 max-w-full rounded-full bg-(--lp-surface)" />
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <Skeleton className="h-32 rounded-[1.25rem] bg-(--lp-ember)/40" />
            <Skeleton className="h-32 rounded-[1.25rem] bg-(--lp-green)/40" />
            <Skeleton className="h-32 rounded-[1.25rem] bg-(--lp-mint)" />
            <Skeleton className="h-32 rounded-[1.25rem] bg-(--lp-surface)" />
          </div>
          <div className="grid gap-2 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <Skeleton className="h-72 rounded-[1.25rem] bg-(--lp-surface)" />
            <Skeleton className="h-72 rounded-[1.25rem] bg-(--lp-surface)" />
          </div>
        </div>
        <span className="sr-only">Loading your dashboard</span>
      </div>
    </AuthShell>
  );
}
