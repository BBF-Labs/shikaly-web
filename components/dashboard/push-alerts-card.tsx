"use client";

import { BellRing } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { TPushState } from "@/hooks/use-push-alerts";

export interface PushAlertsCardProps {
  state: TPushState;
  busy: boolean;
  error: string | null;
  onEnable: () => void;
  onDisable: () => void;
}

const MESSAGES: Record<TPushState, string> = {
  unsupported: "This browser can't show alerts. On an iPhone, add Shikaly to your home screen first.",
  unavailable: "Alerts are not switched on for this business yet.",
  blocked: "Alerts are blocked for this site. Allow notifications in your browser settings, then come back.",
  off: "Get a quick alert on this device for sales, low stock and approvals, even when Shikaly is closed.",
  on: "Alerts are on for this device. You can turn them off any time.",
};

export function PushAlertsCard({ state, busy, error, onEnable, onDisable }: PushAlertsCardProps) {
  const actionable = state === "off" || state === "on";

  return (
    <div className="flex flex-col gap-3 rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-sand dark:bg-muted">
          <BellRing className="size-5 text-ember" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold">Alerts on this device</p>
          <p className="text-xs text-stone">{MESSAGES[state]}</p>
          {error && (
            <p role="alert" className="mt-1 text-xs font-semibold text-alert-ink">
              {error}
            </p>
          )}
        </div>
      </div>
      {actionable && (
        <Button
          type="button"
          variant={state === "on" ? "outline" : "forest"}
          pending={busy}
          onClick={state === "on" ? onDisable : onEnable}
          className="h-11 shrink-0 rounded-[12px]"
        >
          {state === "on" ? "Turn off" : "Turn on alerts"}
        </Button>
      )}
    </div>
  );
}
