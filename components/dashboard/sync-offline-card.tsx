"use client";

import { RefreshCw, TriangleAlert, WifiOff } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/button";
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
    <section
      aria-labelledby="sync-card-title"
      className={cn("flex flex-col rounded-[1.25rem] bg-(--lp-mint) p-5 text-(--lp-mint-ink) sm:p-6", className)}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 id="sync-card-title" className="text-base font-medium opacity-80">
          Sync &amp; offline
        </h3>
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold",
            online ? "bg-(--lp-bg) text-(--lp-ink)" : "bg-(--lp-ember) text-(--lp-ember-ink)",
          )}
        >
          {online ? (
            <>
              <span className="size-2.5 rounded-full bg-(--lp-green)" aria-hidden="true" />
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
        <div className="rounded-[1rem] bg-(--lp-bg) p-4 text-(--lp-ink)">
          <div className="text-sm text-(--lp-muted)">
            Pending sales
          </div>
          <div className="lp-display mt-1 text-3xl tabular-nums">
            {pendingCount}
          </div>
        </div>
        <div className="rounded-[1rem] bg-(--lp-bg) p-4 text-(--lp-ink)">
          <div className="text-sm text-(--lp-muted)">
            Last sync
          </div>
          <div className="mt-2 text-lg font-semibold leading-tight">
            {lastSyncLabel}
          </div>
        </div>
      </div>

      {attentionCount > 0 && (
        <p
          role="status"
          className="mb-4 flex items-center gap-2 rounded-[1rem] bg-(--lp-ember) p-3 text-base font-semibold text-(--lp-ember-ink)"
        >
          <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
          {attentionCount} offline {attentionCount === 1 ? "sale needs" : "sales need"} review
        </p>
      )}

      <div className="flex flex-col gap-2.5 text-base">
        {loading ? (
          <p className="text-base text-center py-2 opacity-80">Checking tills…</p>
        ) : devices.length === 0 ? (
          <p className="text-base text-center py-2 opacity-80">No registered offline tills.</p>
        ) : (
          devices.map((device) => (
            <div key={device.id} className="flex items-center gap-2">
              <span
                className={cn(
                  "size-2 rounded-full shrink-0",
                  device.status === "synced" && "bg-(--lp-green)",
                  device.status === "queued" && "bg-amber-500",
                  device.status === "offline" && "bg-red-500",
                )}
                aria-hidden="true"
              />
              <span className="font-medium">{device.name}</span>
              <span className="ml-auto text-sm font-medium opacity-80">{device.detail}</span>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <Button
          type="button"
          variant="dark"
          size="default"
          onClick={onSyncNow}
          disabled={syncing || !online || !hasQueue}
          className="h-12 w-full text-base"
        >
          <RefreshCw className={cn("size-4", syncing && "animate-spin")} aria-hidden="true" />
          <span>{syncing ? "Syncing…" : "Sync now"}</span>
        </Button>
        {hasQueue && (
          <ButtonLink href={ROUTES.POS_PENDING_SALES} variant="ghost" size="default" className="w-full">
            Review pending sales
          </ButtonLink>
        )}
      </div>
    </section>
  );
}
