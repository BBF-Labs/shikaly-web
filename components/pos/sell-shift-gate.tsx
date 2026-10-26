import { ArrowLeft, KeyRound, TriangleAlert } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/lib";

export interface SellShiftGateProps {
  /** "no-shift": open one first. "error": couldn't check. */
  state: "no-shift" | "error";
  cashierName: string;
  branchName: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
  canBackOffice?: boolean;
}

/** Shown instead of the till when there's no open cash-drawer shift (and the business isn't in solo mode). */
export function SellShiftGate({
  state,
  cashierName,
  branchName,
  message,
  onRetry,
  retrying,
  canBackOffice = false,
}: SellShiftGateProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-(--lp-bg) p-4 font-body text-(--lp-ink)">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-[16px] border border-border bg-card p-6 text-center  sm:p-8">
        <span className="mx-auto flex size-16 items-center justify-center rounded-[1rem] bg-ember-soft text-ember border border-border">
          {state === "error" ? <TriangleAlert className="size-8" aria-hidden="true" /> : <KeyRound className="size-8" aria-hidden="true" />}
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">
            {state === "error" ? "We couldn't check your shift" : "Open a shift to start selling"}
          </h1>
          <p className="text-sm leading-relaxed text-(--lp-muted)">
            {state === "error"
              ? (message ?? "Check the connection and try again.")
              : `Count the float in the cash drawer at ${branchName} first, ${cashierName.split(" ")[0]}. Every sale then lands in your shift's cash-up.`}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          {state === "error" ? (
            <>
              <Button onClick={onRetry} pending={retrying} size="lg" variant="accent" className="w-full">
                Try again
              </Button>
              <ButtonLink href={ROUTES.POS_SHIFT_OPEN} variant="outline" size="lg" className="w-full" arrow>
                Open a shift
              </ButtonLink>
            </>
          ) : (
            <ButtonLink href={ROUTES.POS_SHIFT_OPEN} variant="accent" size="lg" className="w-full" arrow>
              Open a shift
            </ButtonLink>
          )}
          {canBackOffice && (
            <ButtonLink href={ROUTES.DASHBOARD} variant="outline" size="lg" className="w-full" icon={<ArrowLeft aria-hidden="true" />}>
              Back to the dashboard
            </ButtonLink>
          )}
        </div>
      </div>
    </main>
  );
}

/** The till's loading frame, shaped like the two panes. */
export function SellSkeleton() {
  return (
    <div className="flex min-h-dvh flex-col bg-(--lp-bg)" aria-busy="true" aria-label="Loading the till">
      <div className="h-17 bg-(--lp-ink)" />
      <div className="grid flex-1 gap-4 p-4 md:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-3">
          <div className="h-14 animate-pulse rounded-[1rem] bg-white/80" />
          <div className="h-11 w-2/3 animate-pulse rounded-full bg-white/70" />
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="h-30 animate-pulse rounded-[1rem] bg-white/70" />
            ))}
          </div>
        </div>
        <div className="hidden animate-pulse rounded-[1.25rem] bg-white/80 md:block" />
      </div>
    </div>
  );
}
