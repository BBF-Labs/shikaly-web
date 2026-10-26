"use client";

import { LoaderCircle, MonitorSmartphone } from "lucide-react";
import { useEffect, useState } from "react";

import { BranchBadge } from "@/components/dashboard";
import { BrandLockup } from "@/components/layout";
import { Button, ButtonLink } from "@/components/ui/button";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { cn, formatTime } from "@/lib/utils";

const CLOCK_TICK_MS = 15_000;

export interface PosKioskFrameProps {
  /** The paired till's branch; left out on a till that isn't paired yet. */
  branchName?: string | null;
  terminalName?: string | null;
  /** Extra controls at the right of the header (lock, back to till). */
  actions?: React.ReactNode;
  children: React.ReactNode;
  /** Extra classes for `<main>`. */
  className?: string;
}

/** The till's wall clock, refreshed often enough that the minute never looks stale. */
function KioskClock() {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date().toISOString());
    tick();
    const timer = window.setInterval(tick, CLOCK_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <time
      dateTime={now ?? undefined}
      className="shrink-0 font-display text-sm font-semibold tracking-tight tabular-nums text-(--lp-ink) sm:text-lg"
      suppressHydrationWarning
    >
      {now ? formatTime(now) : "--:--"}
    </time>
  );
}

function ConnectionDot() {
  const online = useOnlineStatus();
  return (
    <span
      role="status"
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold sm:h-9 sm:gap-2 sm:px-3",
        online ? "bg-card text-mint-ink ring-1 ring-charcoal/5" : "bg-alert-soft text-alert-ink",
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", online ? "bg-(--lp-ink) motion-safe:animate-pulse" : "bg-alert-ink")}
      />
      {online ? "Online" : "Offline"}
    </span>
  );
}

/** A header action that runs something: "Lock". */
export function KioskHeaderButton({ icon, children, className, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="dark"
      size="sm"
      icon={icon}
      className={cn("h-8 shrink-0 rounded-full px-3 text-xs sm:h-10 sm:rounded-[1rem] sm:px-3.5 sm:text-sm", className)}
      {...props}
    >
      {children}
    </Button>
  );
}

/** A header action that navigates: "Back to till". */
export function KioskHeaderLink({ icon, children, className, ...props }: React.ComponentProps<typeof ButtonLink>) {
  return (
    <ButtonLink
      variant="outline"
      size="sm"
      icon={icon}
      className={cn("h-8 shrink-0 rounded-full bg-card px-3 text-xs sm:h-10 sm:rounded-[1rem] sm:px-3.5 sm:text-sm text-(--lp-ink) ring-1 ring-charcoal/10 hover:bg-(--lp-surface)", className)}
      {...props}
    >
      {children}
    </ButtonLink>
  );
}

/** A centred status card while the till works something out ("Checking your shift…"), or why it can't. */
export function KioskStatus({
  title,
  description,
  pending,
  action,
}: {
  title: string;
  description?: string;
  pending?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10">
      <section
        aria-busy={pending || undefined}
        className="flex w-full max-w-100 flex-col items-center gap-3 rounded-[1.25rem] bg-card px-6 py-9 text-center shadow-[0_1px_2px_rgb(29_30_27/0.04)]"
      >
        {pending && <LoaderCircle className="size-8 animate-spin text-ember" aria-hidden="true" />}
        <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">{title}</h1>
        {description && <p className="text-[0.9375rem] text-(--lp-muted)">{description}</p>}
        {action && <div className="mt-2 w-full">{action}</div>}
      </section>
    </div>
  );
}

/**
 * The till's frame: a compact cream header with the brand, the branch and terminal this browser is
 * paired as, a clock and the connection dot. No navigation away from the till.
 */
export function PosKioskFrame({ branchName, terminalName, actions, children, className }: PosKioskFrameProps) {
  const hasMeta = Boolean(branchName || terminalName);

  return (
    <div className="flex min-h-dvh flex-col bg-(--lp-bg) font-body text-(--lp-ink) print:min-h-0 print:bg-card">
      <header className="sticky top-0 z-30 border-b border-charcoal/5 bg-(--lp-bg)/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6 sm:py-2.5">
          <div className="order-1 flex shrink-0 items-center">
            <BrandLockup size="sm" href="" />
          </div>

          <div className="order-2 flex shrink-0 items-center gap-2 sm:gap-3 md:order-3">
            <ConnectionDot />
            <KioskClock />
            {actions}
          </div>

          {hasMeta && (
            <div className="no-scrollbar order-3 flex w-full min-w-0 items-center gap-2 overflow-x-auto py-0.5 md:order-2 md:w-auto md:flex-1 md:justify-center lg:justify-start">
              {branchName && <BranchBadge branchName={branchName} className="h-8 shrink-0 text-xs sm:h-9 sm:text-sm" />}
              {terminalName && (
                <span className="inline-flex h-8 shrink-0 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-card px-2.5 text-xs font-semibold ring-1 ring-charcoal/5 sm:h-9 sm:gap-2 sm:px-3 sm:text-sm">
                  <MonitorSmartphone className="size-3.5 shrink-0 text-(--lp-muted) sm:size-4" aria-hidden="true" />
                  <span className="truncate">{terminalName}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </header>
      <main id="main-content" className={cn("flex flex-1 flex-col justify-center", className)}>
        {children}
      </main>
    </div>
  );
}
