"use client";

import type { IPairedDevice } from "@/interface";
import { STORAGE_KEYS } from "@/lib";

import { useLocalStorage } from "./use-local-storage";

/** A stable default, so the storage hook's snapshot doesn't change identity between renders. */
const NOT_PAIRED: IPairedDevice | null = null;

/** This browser's till pairing (null when it isn't a till), and a setter that stores or forgets it. */
export function usePairedDevice() {
  return useLocalStorage(STORAGE_KEYS.POS_DEVICE, NOT_PAIRED);
}
