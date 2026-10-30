"use client";

import { useCallback, useEffect, useMemo } from "react";

import type { IOutboxEntry } from "@/interface";
import { countByStatus, discardFromQueue, retryInQueue, useOutboxStore } from "@/lib";

/** The till's outbox (IndexedDB), loaded once and kept in step across tabs. */
export function useOfflineQueue() {
  const entries = useOutboxStore((state) => state.entries);
  const loaded = useOutboxStore((state) => state.loaded);
  const lastSyncAt = useOutboxStore((state) => state.lastSyncAt);
  const load = useOutboxStore((state) => state.load);
  const update = useOutboxStore((state) => state.update);
  const enqueue = useOutboxStore((state) => state.enqueue);

  useEffect(() => {
    if (!loaded) void load();
  }, [loaded, load]);

  const counts = useMemo(() => countByStatus(entries), [entries]);
  const syncing = useMemo(() => entries.some((entry) => entry.status === "syncing"), [entries]);

  const retry = useCallback(
    (operationId: string) => update((current) => retryInQueue(current, operationId, crypto.randomUUID())),
    [update],
  );

  const discard = useCallback(
    (operationId: string) => update((current) => discardFromQueue(current, operationId)),
    [update],
  );

  const add = useCallback((entry: IOutboxEntry) => enqueue(entry), [enqueue]);

  return { entries, loaded, counts, syncing, lastSyncAt, update, enqueue: add, retry, discard };
}
