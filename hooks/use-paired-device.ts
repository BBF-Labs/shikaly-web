"use client";

import { useCallback, useMemo } from "react";

import type { IPairedDevice } from "@/interface";
import { getItem, STORAGE_KEYS, useScopeStore } from "@/lib";

import { useLocalStorage } from "./use-local-storage";

export interface IStoredPairedDevices {
  devices: Record<string, IPairedDevice>;
  lastActiveBusinessId?: string | null;
}

const DEFAULT_STORE: IStoredPairedDevices = {
  devices: {},
  lastActiveBusinessId: null,
};

/** Normalizes legacy or partial storage formats into a standard multi-business map. */
function normalizeStore(raw: unknown): IStoredPairedDevices {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_STORE;
  }

  // Case 1: Already has .devices property
  if ("devices" in raw && typeof (raw as IStoredPairedDevices).devices === "object" && (raw as IStoredPairedDevices).devices !== null) {
    return {
      devices: (raw as IStoredPairedDevices).devices,
      lastActiveBusinessId: (raw as IStoredPairedDevices).lastActiveBusinessId ?? null,
    };
  }

  // Case 2: Legacy single-device flat structure { device_id, business_id, ... }
  if ("device_id" in raw && "business_id" in raw) {
    const legacy = raw as IPairedDevice;
    return {
      devices: { [legacy.business_id]: legacy },
      lastActiveBusinessId: legacy.business_id,
    };
  }

  // Case 3: Raw record map { [bizId]: IPairedDevice }
  const record = raw as Record<string, IPairedDevice>;
  const keys = Object.keys(record);
  if (keys.length > 0 && typeof record[keys[0]] === "object" && record[keys[0]]?.device_id) {
    return {
      devices: record,
      lastActiveBusinessId: keys[0] ?? null,
    };
  }

  return DEFAULT_STORE;
}

/**
 * Reads and writes this browser's till pairing, strictly scoped per business.
 * When called inside an active business scope (e.g. POS, shift management, devices dashboard),
 * it returns the device paired specifically for that business (or null if not yet paired).
 * Cashiers and owners can pair multiple businesses on one browser without colliding or leaking branch IDs.
 */
export function usePairedDevice(explicitBusinessId?: string | null) {
  const scopeBusinessId = useScopeStore((state) => state.businessId);
  const targetBusinessId =
    explicitBusinessId !== undefined ? explicitBusinessId : (scopeBusinessId || null);

  const [rawStore, setRawStore] = useLocalStorage<IStoredPairedDevices>(
    STORAGE_KEYS.POS_DEVICE,
    DEFAULT_STORE,
  );

  const store = useMemo(() => normalizeStore(rawStore), [rawStore]);

  // Determine which paired device to return
  const currentDevice = useMemo((): IPairedDevice | null => {
    if (targetBusinessId) {
      return store.devices[targetBusinessId] ?? null;
    }
    // If no specific business is in scope (e.g. unauthenticated PIN unlock page),
    // return the last active business's paired till, or the first available paired till
    if (store.lastActiveBusinessId && store.devices[store.lastActiveBusinessId]) {
      return store.devices[store.lastActiveBusinessId];
    }
    const all = Object.values(store.devices);
    return all[0] ?? null;
  }, [store, targetBusinessId]);

  const setPairedDevice = useCallback(
    (device: IPairedDevice | null, forBusinessId?: string) => {
      const bizId =
        forBusinessId ||
        device?.business_id ||
        targetBusinessId ||
        currentDevice?.business_id;

      const current = normalizeStore(getItem(STORAGE_KEYS.POS_DEVICE) ?? rawStore);
      const nextDevices = { ...current.devices };

      if (!bizId) {
        if (device === null) {
          setRawStore(DEFAULT_STORE);
        }
        return;
      }

      if (device === null) {
        delete nextDevices[bizId];
        const remainingKeys = Object.keys(nextDevices);
        const nextActive =
          current.lastActiveBusinessId === bizId
            ? (remainingKeys[0] ?? null)
            : current.lastActiveBusinessId;

        setRawStore({
          devices: nextDevices,
          lastActiveBusinessId: nextActive,
        });
      } else {
        nextDevices[bizId] = device;
        setRawStore({
          devices: nextDevices,
          lastActiveBusinessId: bizId,
        });
      }
    },
    [targetBusinessId, currentDevice?.business_id, rawStore, setRawStore],
  );

  return [currentDevice, setPairedDevice] as const;
}

/** Returns all devices paired across all businesses in this browser. */
export function useAllPairedDevices(): IPairedDevice[] {
  const [rawStore] = useLocalStorage<IStoredPairedDevices>(
    STORAGE_KEYS.POS_DEVICE,
    DEFAULT_STORE,
  );
  const store = useMemo(() => normalizeStore(rawStore), [rawStore]);
  return useMemo(() => Object.values(store.devices), [store.devices]);
}
