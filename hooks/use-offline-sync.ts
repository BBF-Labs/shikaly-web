"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

import type { IShift } from "@/interface";
import {
  API_ERROR_CODES,
  applyResolution,
  blockedByDependency,
  classifyRequestFailure,
  describeRequestError,
  findClosedShiftConflict,
  getErrorCode,
  getErrorStatus,
  markConflict,
  markFailed,
  markPending,
  markSyncing,
  OFFLINE_SYNC_INTERVAL_MS,
  queryKeys,
  recoverInterrupted,
  replaceEntry,
  resolveOperationResult,
  syncableEntries,
  toSyncOperation,
  useAuthStore,
  useOutboxStore,
  useTillStore,
} from "@/lib";
import { listShiftsRequest } from "@/services/shift.service";
import { syncOperationsRequest } from "@/services/sync.service";

import { useNetworkStatus } from "./use-network-status";
import { useOfflineQueue } from "./use-offline-queue";
import { useTillIdentity } from "./use-till";

let flushing = false;

/** Sends the till's outbox with its device token and the signed-in cashier's session. */
export function useOfflineSync(autoFlush = true) {
  const queryClient = useQueryClient();
  const online = useNetworkStatus();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const locked = useAuthStore((state) => state.locked);
  const { identity } = useTillIdentity();
  const { entries, counts, syncing, lastSyncAt } = useOfflineQueue();
  const signedIn = isAuthenticated && !locked;
  const latest = useRef({ online, signedIn });
  useEffect(() => {
    latest.current = { online, signedIn };
  }, [online, signedIn]);

  const flush = useCallback(async () => {
    const till = useTillStore.getState().identity;
    const { online: isOnline, signedIn: hasCashier } = latest.current;
    if (flushing || !isOnline || !hasCashier || !till) return;
    flushing = true;
    const outbox = useOutboxStore.getState();
    const update = outbox.update;
    // Nothing is mid-flight when no flush holds the lock, so a "syncing" item was cut off by a closed tab.
    let current = outbox.loaded ? outbox.entries : await outbox.load();
    if (current.some((entry) => entry.status === "syncing")) current = await update(recoverInterrupted);
    const queued = syncableEntries(current);
    if (queued.length === 0) {
      flushing = false;
      return;
    }

    let synced = 0;
    let needsReview = 0;
    let reachedServer = false;
    try {
      let shifts: IShift[] = [];
      if (queued.some((entry) => entry.kind === "sale" && entry.shiftId)) {
        try {
          shifts = await listShiftsRequest({ device_id: till.device_id });
        } catch {
          shifts = [];
        }
      }

      for (const entry of queued) {
        if (blockedByDependency(entry, useOutboxStore.getState().entries)) continue;
        const conflict = entry.kind === "sale" ? findClosedShiftConflict(entry, shifts) : null;
        if (conflict) {
          await update((items) => replaceEntry(items, entry.operationId, (item) => markConflict(item, conflict)));
          needsReview += 1;
          continue;
        }

        await update((items) =>
          replaceEntry(items, entry.operationId, (item) => markSyncing(item, new Date().toISOString())),
        );
        try {
          const response = await syncOperationsRequest({
            device_id: till.device_id,
            business_id: till.business_id,
            operations: [toSyncOperation(entry)],
          });
          reachedServer = true;
          const resolution = resolveOperationResult(response.operations, entry.operationId);
          await update((items) => replaceEntry(items, entry.operationId, (item) => applyResolution(item, resolution)));
          if (resolution.kind === "accepted") synced += 1;
          else if (resolution.kind === "rejected") needsReview += 1;
        } catch (error) {
          if (getErrorCode(error) === API_ERROR_CODES.DEVICE_REVOKED) return;
          const reason = describeRequestError(error);
          if (classifyRequestFailure(getErrorStatus(error)) === "retry-later") {
            await update((items) => replaceEntry(items, entry.operationId, (item) => markPending(item, reason)));
            break;
          }
          reachedServer = true;
          await update((items) => replaceEntry(items, entry.operationId, (item) => markFailed(item, reason)));
          needsReview += 1;
        }
      }
    } finally {
      flushing = false;
      if (reachedServer) void useOutboxStore.getState().markSynced(new Date().toISOString());
      void queryClient.invalidateQueries({ queryKey: queryKeys.sync.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
    }
    if (synced > 0) toast.success(`${synced} offline ${synced === 1 ? "change" : "changes"} synced.`);
    if (needsReview > 0) {
      toast.warning(`${needsReview} offline ${needsReview === 1 ? "change needs" : "changes need"} your attention on the Sync screen.`);
    }
  }, [queryClient]);

  const pendingCount = counts.pending;
  const tillId = identity?.device_id ?? null;
  useEffect(() => {
    if (autoFlush && online && signedIn && tillId && pendingCount > 0) void flush();
  }, [autoFlush, online, signedIn, tillId, pendingCount, flush]);

  useEffect(() => {
    if (!autoFlush) return;
    const timer = window.setInterval(() => void flush(), OFFLINE_SYNC_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoFlush, flush]);

  return { entries, counts, syncing, lastSyncAt, canSync: signedIn && !!identity, flush };
}
