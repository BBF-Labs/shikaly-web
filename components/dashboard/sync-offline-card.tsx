"use client";

import { useEffect, useState } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { toast } from "sonner";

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
    <section
      aria-labelledby="sync-card-title"
      className={cn(
        "flex flex-col rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 id="sync-card-title" className="font-display text-lg font-bold text-charcoal">
          Sync &amp; offline
        </h3>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold",
            isOnline ? "bg-mint text-mint-ink" : "bg-amber-100 text-amber-800",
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
        <div className="rounded-xl bg-sand p-3">
          <div className="text-[0.6875rem] font-semibold text-stone uppercase tracking-wide">
            Pending writes
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-charcoal tabular-nums">
            {pendingWrites}
          </div>
        </div>
        <div className="rounded-xl bg-sand p-3">
          <div className="text-[0.6875rem] font-semibold text-stone uppercase tracking-wide">
            Last sync
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-charcoal tabular-nums">
            {lastSync}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 text-sm">
        {devices.length === 0 ? (
          <p className="text-xs text-stone italic text-center py-2">No registered offline tills.</p>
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
              <span className="font-medium text-charcoal">{device.name}</span>
              <span className="ml-auto text-xs font-semibold text-stone">{device.detail}</span>
            </div>
          ))
        )}
      </div>

      <button
        type="button"
        onClick={handleSyncNow}
        disabled={syncing}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-stone/30 py-2 text-sm font-bold text-charcoal hover:bg-sand transition"
      >
        <RefreshCw className={cn("size-4", syncing && "animate-spin text-ember")} aria-hidden="true" />
        {syncing ? "Syncing…" : "Sync now"}
      </button>
    </section>
  );
}
