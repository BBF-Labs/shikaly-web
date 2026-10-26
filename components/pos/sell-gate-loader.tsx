"use client";

import { LoaderCircle, MonitorSmartphone } from "lucide-react";

export interface PosGateLoaderProps {
  title?: string;
  message?: string;
}

export function PosGateLoader({
  title = "Preparing POS Terminal",
  message = "Verifying register status…",
}: PosGateLoaderProps) {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="flex min-h-dvh items-center justify-center bg-(--lp-bg) p-4 font-body text-(--lp-ink) dark:bg-background dark:text-foreground"
    >
      <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-[16px] border border-border bg-card p-6 text-center  dark:border-border dark:bg-card  sm:p-8">
        <span className="flex size-16 items-center justify-center rounded-[1rem] border border-forest/20 bg-(--lp-ink)/10 text-(--lp-ink) dark:border-mint/20 dark:bg-mint/10 dark:text-mint">
          <MonitorSmartphone className="size-8" aria-hidden="true" />
        </span>

        <div className="flex flex-col items-center gap-2">
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-(--lp-muted) dark:text-muted-foreground">
            {message}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-forest/20 bg-(--lp-surface) px-4 py-1.5 text-xs font-semibold text-(--lp-ink) dark:border-mint/20 dark:bg-muted/40 dark:text-mint">
          <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
          <span>Syncing register…</span>
        </div>
      </div>
    </main>
  );
}
