"use client";

import { useCallback, useSyncExternalStore } from "react";

import { getItem, removeItem, setItem, STORAGE_ROOT_KEY } from "@/lib";

type Listener = () => void;

const listeners = new Set<Listener>();
const snapshotCache = new Map<string, { serialized: string; value: unknown }>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener) {
  // Every write to any path fires a `storage` event for the whole `shikaly`
  // entry (`key === null` means the storage was cleared), so ignore other
  // keys here; the per-path snapshot cache below then stops writes to *other*
  // paths from re-rendering this hook's component.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_ROOT_KEY) listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Reactive read/write access to one path in the app's `shikaly` localStorage
 * object, for component use. Non-component code (the axios interceptor, the
 * auth store's init) calls `lib/local-storage.ts`'s plain functions directly,
 * since hooks can't be called there.
 *
 * The snapshot is cached per path, comparing the serialized value rather than
 * the parsed object — `getItem` parses fresh JSON on every call, so without
 * this, `useSyncExternalStore` would see a new object reference on every
 * read and re-render in a loop even when nothing actually changed. The same
 * comparison is what keeps a write to a different path (same shared entry,
 * same `storage` event) from re-rendering this component.
 */
export function useLocalStorage<T>(key: string, defaultValue: T) {
  const getSnapshot = useCallback((): T => {
    const value = getItem<T>(key) ?? defaultValue;
    const serialized = JSON.stringify(value);
    const cached = snapshotCache.get(key);
    if (cached && cached.serialized === serialized) {
      return cached.value as T;
    }
    snapshotCache.set(key, { serialized, value });
    return value;
  }, [key, defaultValue]);

  const getServerSnapshot = useCallback(() => defaultValue, [defaultValue]);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = useCallback(
    (next: T | null) => {
      if (next === null) {
        removeItem(key);
      } else {
        setItem(key, next);
      }
      notify();
    },
    [key],
  );

  return [value, setValue] as const;
}
