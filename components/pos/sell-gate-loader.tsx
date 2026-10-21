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
      className="flex min-h-dvh items-center justify-center bg-cream p-4 font-body text-charcoal dark:bg-background dark:text-foreground"
    >
      <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-[16px] border-[1.5px] border-ink bg-white p-6 text-center shadow-[4px_4px_0_var(--ink)] dark:border-border dark:bg-card dark:shadow-[4px_4px_0_var(--border)] sm:p-8">
        <span className="flex size-16 items-center justify-center rounded-[12px] border border-forest/20 bg-forest/10 text-forest dark:border-mint/20 dark:bg-mint/10 dark:text-mint">
          <MonitorSmartphone className="size-8" aria-hidden="true" />
        </span>

        <div className="flex flex-col items-center gap-2">
          <h1 className="font-display text-xl font-extrabold tracking-tight text-ink dark:text-foreground sm:text-2xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-stone dark:text-muted-foreground">
            {message}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-forest/20 bg-sand/60 px-4 py-1.5 text-xs font-semibold text-forest dark:border-mint/20 dark:bg-muted/40 dark:text-mint">
          <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
          <span>Syncing register…</span>
        </div>
      </div>
    </main>
  );
}
