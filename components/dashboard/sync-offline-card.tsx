"use client";

import { useEffect, useState } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface IDeviceSyncState {
  id: string;
  name: string;
  status: "synced" | "queued" | "offline";
  detail: string;
}

export interface SyncOfflineCardProps {
  className?: string;
  devices?: IDeviceSyncState[];
  pendingWrites?: number;
  lastSync?: string;
}

export function SyncOfflineCard({
  className,
  devices: initialDevices = [],
  pendingWrites: initialPendingWrites = 0,
  lastSync: initialLastSync = "Synced",
}: SyncOfflineCardProps) {
  const [isOnline, setIsOnline] = useState<boolean>(() => (typeof navigator !== "undefined" ? navigator.onLine : true));
  const [pendingWrites, setPendingWrites] = useState<number>(initialPendingWrites);
  const [lastSync, setLastSync] = useState<string>(initialLastSync);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [devices, setDevices] = useState<IDeviceSyncState[]>(initialDevices);

  useEffect(() => {
    setDevices(initialDevices);
  }, [initialDevices]);

  useEffect(() => {
    setPendingWrites(initialPendingWrites);
  }, [initialPendingWrites]);

  useEffect(() => {
    setLastSync(initialLastSync);
  }, [initialLastSync]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleSyncNow = () => {
    if (syncing) return;
    setSyncing(true);

    setTimeout(() => {
      setSyncing(false);
      setPendingWrites(0);
      setLastSync("Just now");
      setDevices((prev) =>
        prev.map((d) => (d.status === "queued" ? { ...d, status: "synced", detail: "Synced" } : d)),
      );
      toast.success("Offline payloads synced successfully");
    }, 600);
  };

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
            isOnline ? "bg-mint text-mint-ink" : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
          )}
        >
          {isOnline ? (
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
            Pending writes
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-charcoal dark:text-foreground tabular-nums">
            {pendingWrites}
          </div>
        </div>
        <div className="rounded-xl bg-sand dark:bg-muted/30 p-3">
          <div className="text-[0.6875rem] font-semibold text-stone dark:text-muted-foreground uppercase tracking-wide">
            Last sync
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-charcoal dark:text-foreground tabular-nums">
            {lastSync}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 text-sm">
        {devices.length === 0 ? (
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

      <Button
        type="button"
        variant="outline"
        size="default"
        onClick={handleSyncNow}
        disabled={syncing}
        className="mt-4 w-full"
      >
        <RefreshCw className={cn("size-4", syncing && "animate-spin text-ember")} aria-hidden="true" />
        <span>{syncing ? "Syncing…" : "Sync now"}</span>
      </Button>
    </Card>
  );
}
