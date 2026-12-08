import { CloudOff, LockKeyhole } from "lucide-react";

import { IconBadge, PillButton, PillButtonLink } from "@/components/auth";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";

/** For a manager, cashier or stock clerk: payouts belong to the owner and business admins. */
export function PayoutsAccessDenied({ className }: { className?: string }) {
  return (
    <section
      aria-labelledby="denied-title"
      className={cn(COMPLIANCE_STYLES.CARD, "mx-auto flex max-w-lg flex-col items-center gap-4 text-center", className)}
    >
      <IconBadge>
        <LockKeyhole />
      </IconBadge>
      <h1 id="denied-title" className="font-display text-2xl font-semibold tracking-tight text-(--lp-ink) sm:text-3xl">
        Only the owner can set up payouts
      </h1>
      <p className="text-sm leading-relaxed text-(--lp-muted) sm:text-base">
        Verifying the business and choosing where money is paid are for the owner and business admins. Ask them if
        you need card or MoMo payouts switched on.
      </p>
      <PillButtonLink href={ROUTES.DASHBOARD} size="md" className="sm:w-auto">
        Back to dashboard
      </PillButtonLink>
    </section>
  );
}

export interface PayoutsLoadErrorProps {
  message: string;
  onRetry: () => void;
  retrying?: boolean;
}

/** When the verification record can't be read. */
export function PayoutsLoadError({ message, onRetry, retrying }: PayoutsLoadErrorProps) {
  return (
    <section
      aria-labelledby="load-error-title"
      className={cn(COMPLIANCE_STYLES.CARD, "mx-auto flex max-w-lg flex-col items-center gap-4 text-center")}
    >
      <IconBadge>
        <CloudOff />
      </IconBadge>
      <h1 id="load-error-title" className="font-display text-2xl font-semibold tracking-tight text-(--lp-ink)">
        We couldn&apos;t load your payouts
      </h1>
      <p role="alert" className="text-sm text-(--lp-muted) sm:text-base">
        {message}
      </p>
      <PillButton size="md" className="sm:w-auto" onClick={onRetry} pending={retrying}>
        Try again
      </PillButton>
    </section>
  );
}

/** Placeholder blocks in the shape of the payouts screens while they load. */
export function PayoutsSkeleton({ variant = "overview" }: { variant?: "overview" | "wizard" }) {
  const block = "animate-pulse rounded-[1.75rem] bg-(--lp-bg)/70 motion-reduce:animate-none";
  return (
    <div role="status" aria-label="Loading payouts" className="flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col gap-2">
        <div className="h-9 w-64 max-w-full animate-pulse rounded-[1rem] bg-(--lp-surface) motion-reduce:animate-none" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-(--lp-surface) motion-reduce:animate-none" />
      </div>
      {variant === "overview" ? (
        <div className="grid gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-5 sm:gap-6">
            <div className={cn(block, "h-64")} />
            <div className={cn(block, "h-80")} />
          </div>
          <div className={cn(block, "h-96")} />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)]">
          <div className={cn(block, "hidden h-80 lg:block")} />
          <div className={cn(block, "h-[28rem]")} />
        </div>
      )}
    </div>
  );
}
