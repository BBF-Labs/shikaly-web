"use client";

import { useCallback, useMemo } from "react";

import type { IOfflineSaleEntry } from "@/interface";
import {
  countByStatus,
  normalizeQueue,
  readOfflineQueue,
  replaceEntry,
  retryEntry,
  STORAGE_KEYS,
} from "@/lib";

import { useLocalStorage } from "./use-local-storage";

const EMPTY_RAW: unknown[] = [];

export function useOfflineQueue() {
  const [raw, setRaw] = useLocalStorage<unknown>(STORAGE_KEYS.POS_OFFLINE_QUEUE, EMPTY_RAW);
  const entries = useMemo(() => normalizeQueue(raw), [raw]);
  const counts = useMemo(() => countByStatus(entries), [entries]);
  const syncing = useMemo(() => entries.some((entry) => entry.status === "syncing"), [entries]);

  const update = useCallback(
    (change: (current: IOfflineSaleEntry[]) => IOfflineSaleEntry[]) => {
      const next = change(readOfflineQueue());
      setRaw(next.length > 0 ? next : null);
    },
    [setRaw],
  );

  const enqueue = useCallback((entry: IOfflineSaleEntry) => update((current) => [...current, entry]), [update]);

  const retry = useCallback(
    (operationId: string) =>
      update((current) => replaceEntry(current, operationId, (entry) => retryEntry(entry, crypto.randomUUID()))),
    [update],
  );

  const discard = useCallback(
    (operationId: string) => update((current) => current.filter((entry) => entry.operationId !== operationId)),
    [update],
  );

  return { entries, counts, syncing, update, enqueue, retry, discard };
}
