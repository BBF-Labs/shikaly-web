"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

import {
  applyResolution,
  classifyRequestFailure,
  describeRequestError,
  findClosedShiftConflict,
  getErrorStatus,
  getOrCreateBrowserTerminalId,
  markConflict,
  markFailed,
  markPending,
  markSyncing,
  playSound,
  OFFLINE_SYNC_INTERVAL_MS,
  queryKeys,
  readOfflineQueue,
  recoverInterrupted,
  replaceEntry,
  resolveOperationResult,
  syncableEntries,
  toSyncOperation,
  useAuthStore,
  useScopeStore,
} from "@/lib";
import type { IShift } from "@/interface";
import { listShiftsRequest } from "@/services/shift.service";
import { syncOperationsRequest } from "@/services/sync.service";

import { useNetworkStatus } from "./use-network-status";
import { useOfflineQueue } from "./use-offline-queue";
import { usePairedDevice } from "./use-paired-device";

let flushing = false;

export function useOfflineSync(autoFlush = true) {
  const queryClient = useQueryClient();
  const online = useNetworkStatus();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const businessId = useScopeStore((state) => state.businessId);
  const [pairedDevice] = usePairedDevice();
  const { entries, counts, syncing, update } = useOfflineQueue();
  const latest = useRef({ online, isAuthenticated, businessId, deviceId: pairedDevice?.device_id ?? null });
  const pairedDeviceId = pairedDevice?.device_id ?? null;
  useEffect(() => {
    latest.current = { online, isAuthenticated, businessId, deviceId: pairedDeviceId };
  }, [online, isAuthenticated, businessId, pairedDeviceId]);

  const flush = useCallback(async () => {
    const { online: isOnline, isAuthenticated: signedIn, businessId: activeBusinessId, deviceId } = latest.current;
    if (flushing || !isOnline || !signedIn || !activeBusinessId) return;
    flushing = true;
    // Nothing is mid-flight when no flush holds the lock, so a "syncing" sale was cut off by a closed tab.
    if (readOfflineQueue().some((entry) => entry.status === "syncing")) update(recoverInterrupted);
    const queued = syncableEntries(readOfflineQueue());
    if (queued.length === 0) {
      flushing = false;
      return;
    }

    const terminalId = deviceId ?? getOrCreateBrowserTerminalId();
    let synced = 0;
    let needsReview = 0;
    try {
      let shifts: IShift[] = [];
      if (queued.some((entry) => entry.shiftId)) {
        try {
          shifts = await listShiftsRequest({ device_id: terminalId });
        } catch {
          shifts = [];
        }
      }

      for (const entry of queued) {
        const conflict = findClosedShiftConflict(entry, shifts);
        if (conflict) {
          update((current) => replaceEntry(current, entry.operationId, (item) => markConflict(item, conflict)));
          needsReview += 1;
          continue;
        }

        update((current) =>
          replaceEntry(current, entry.operationId, (item) => markSyncing(item, new Date().toISOString())),
        );
        try {
          const response = await syncOperationsRequest({
            device_id: terminalId,
            business_id: activeBusinessId,
            operations: [toSyncOperation(entry)],
          });
          const resolution = resolveOperationResult(response.operations, entry.operationId);
          update((current) => replaceEntry(current, entry.operationId, (item) => applyResolution(item, resolution)));
          if (resolution.kind === "accepted") synced += 1;
          else if (resolution.kind === "rejected") needsReview += 1;
        } catch (error) {
          const reason = describeRequestError(error);
          if (classifyRequestFailure(getErrorStatus(error)) === "retry-later") {
            update((current) => replaceEntry(current, entry.operationId, (item) => markPending(item, reason)));
            break;
          }
          update((current) => replaceEntry(current, entry.operationId, (item) => markFailed(item, reason)));
          needsReview += 1;
        }
      }
    } finally {
      flushing = false;
      void queryClient.invalidateQueries({ queryKey: queryKeys.sync.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
    }
    if (synced > 0) playSound("sync_complete");
    if (synced > 0) toast.success(`${synced} offline ${synced === 1 ? "sale" : "sales"} synced.`);
    if (needsReview > 0) {
      toast.warning(`${needsReview} offline ${needsReview === 1 ? "sale needs" : "sales need"} your attention.`);
    }
  }, [queryClient, update]);

  const pendingCount = counts.pending;
  useEffect(() => {
    if (autoFlush && online && isAuthenticated && pendingCount > 0) void flush();
  }, [autoFlush, online, isAuthenticated, pendingCount, flush]);

  useEffect(() => {
    if (!autoFlush) return;
    const timer = window.setInterval(() => void flush(), OFFLINE_SYNC_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoFlush, flush]);

  return { entries, counts, syncing, flush };
}
