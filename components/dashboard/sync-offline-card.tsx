"use client";

import { RefreshCw, TriangleAlert, WifiOff } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { IDeviceSyncState } from "@/interface";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

export type { IDeviceSyncState } from "@/interface";

export interface SyncOfflineCardProps {
  className?: string;
  online: boolean;
  syncing: boolean;
  pendingCount: number;
  attentionCount: number;
  lastSyncLabel: string;
  devices?: IDeviceSyncState[];
  loading?: boolean;
  onSyncNow: () => void;
}

const NO_DEVICES: IDeviceSyncState[] = [];

export function SyncOfflineCard({
  className,
  online,
  syncing,
  pendingCount,
  attentionCount,
  lastSyncLabel,
  devices = NO_DEVICES,
  loading = false,
  onSyncNow,
}: SyncOfflineCardProps) {
  const hasQueue = pendingCount > 0 || attentionCount > 0;

  return (
    <Card
      variant="interactive"
      aria-labelledby="sync-card-title"
      className={cn("flex flex-col p-5", className)}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 id="sync-card-title" className="font-display text-lg font-bold text-charcoal dark:text-foreground">
          Sync &amp; offline
        </h3>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold",
            online ? "bg-mint text-mint-ink" : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
          )}
        >
          {online ? (
            <>
              <span className="size-2 rounded-full bg-mint-ink" aria-hidden="true" />
              Online
            </>
          ) : (
            <>
              <WifiOff className="size-3" aria-hidden="true" />
              Offline
            </>
          )}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="rounded-xl bg-sand dark:bg-muted/30 p-3">
          <div className="text-[0.6875rem] font-semibold text-stone dark:text-muted-foreground uppercase tracking-wide">
            Pending sales
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-charcoal dark:text-foreground tabular-nums">
            {pendingCount}
          </div>
        </div>
        <div className="rounded-xl bg-sand dark:bg-muted/30 p-3">
          <div className="text-[0.6875rem] font-semibold text-stone dark:text-muted-foreground uppercase tracking-wide">
            Last sync
          </div>
          <div className="mt-1 font-display text-lg font-extrabold text-charcoal dark:text-foreground">
            {lastSyncLabel}
          </div>
        </div>
      </div>

      {attentionCount > 0 && (
        <p
          role="status"
          className="mb-4 flex items-center gap-2 rounded-xl bg-alert-soft p-3 text-sm font-semibold text-alert-ink"
        >
          <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
          {attentionCount} offline {attentionCount === 1 ? "sale needs" : "sales need"} review
        </p>
      )}

      <div className="flex flex-col gap-2.5 text-sm">
        {loading ? (
          <p className="text-xs text-stone dark:text-muted-foreground text-center py-2">Checking tills…</p>
        ) : devices.length === 0 ? (
          <p className="text-xs text-stone dark:text-muted-foreground italic text-center py-2">No registered offline tills.</p>
        ) : (
          devices.map((device) => (
            <div key={device.id} className="flex items-center gap-2">
              <span
                className={cn(
                  "size-2 rounded-full shrink-0",
                  device.status === "synced" && "bg-emerald-600",
                  device.status === "queued" && "bg-amber-500",
                  device.status === "offline" && "bg-red-500",
                )}
                aria-hidden="true"
              />
              <span className="font-medium text-charcoal dark:text-foreground">{device.name}</span>
              <span className="ml-auto text-xs font-semibold text-stone dark:text-muted-foreground">{device.detail}</span>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={onSyncNow}
          disabled={syncing || !online || !hasQueue}
          className="w-full"
        >
          <RefreshCw className={cn("size-4", syncing && "animate-spin text-ember")} aria-hidden="true" />
          <span>{syncing ? "Syncing…" : "Sync now"}</span>
        </Button>
        {hasQueue && (
          <ButtonLink href={ROUTES.POS_PENDING_SALES} variant="ghost" size="default" className="w-full">
            Review pending sales
          </ButtonLink>
        )}
      </div>
    </Card>
  );
}
