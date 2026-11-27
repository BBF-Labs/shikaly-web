"use client";

import { create } from "zustand";

import type { ITillIdentity } from "@/interface";

import { useAuthStore } from "./auth-store";
import { ROUTES } from "./constants";
import { isTillPath } from "./customer-routes";
import { removeItem } from "./local-storage";
import { useOutboxStore } from "./outbox-store";
import { clearSessionQueries } from "./query-client";
import { STORAGE_KEYS } from "./storage-keys";
import { getTillIdentity, isTillDbAvailable, saveTillIdentity, wipeTillDb } from "./till-db";

export type TTillStatus = "unknown" | "loading" | "unpaired" | "paired";

interface TillState {
  status: TTillStatus;
  identity: ITillIdentity | null;
  load: () => Promise<ITillIdentity | null>;
  pair: (identity: ITillIdentity) => Promise<void>;
  update: (change: Partial<ITillIdentity>) => Promise<void>;
  wipe: () => Promise<void>;
}

let loading: Promise<ITillIdentity | null> | null = null;

export const useTillStore = create<TillState>((set, get) => ({
  status: "unknown",
  identity: null,

  load: () => {
    const { status, identity } = get();
    if (status === "paired" || status === "unpaired") return Promise.resolve(identity);
    if (!loading) {
      set({ status: "loading" });
      loading = (isTillDbAvailable() ? getTillIdentity() : Promise.resolve(null))
        .catch(() => null)
        .then((stored) => {
          set({ status: stored ? "paired" : "unpaired", identity: stored });
          return stored;
        })
        .finally(() => {
          loading = null;
        });
    }
    return loading;
  },

  pair: async (identity) => {
    await saveTillIdentity(identity);
    set({ status: "paired", identity });
  },

  update: async (change) => {
    const current = get().identity;
    if (!current) return;
    const next = { ...current, ...change };
    set({ identity: next });
    await saveTillIdentity(next).catch(() => undefined);
  },

  wipe: async () => {
    try {
      await wipeTillDb();
    } finally {
      useOutboxStore.getState().reset();
      set({ status: "unpaired", identity: null });
    }
  },
}));

export function currentDeviceToken(): string | null {
  return useTillStore.getState().identity?.device_token ?? null;
}

let revoking = false;

export async function handleTillRevoked(): Promise<void> {
  if (revoking || typeof window === "undefined") return;
  revoking = true;
  await useTillStore.getState().wipe();
  // Off the till (a public page, the dashboard) the browser stays put: only the till's data goes.
  if (!isTillPath(window.location.pathname)) {
    // A till locked for its PIN screen can't unlock any more, so its session goes too; no navigation.
    if (useAuthStore.getState().locked) {
      useAuthStore.getState().clearAuth();
      clearSessionQueries();
    } else removeItem(STORAGE_KEYS.TILL_LOCKED);
    revoking = false;
    return;
  }
  useAuthStore.getState().clearAuth();
  clearSessionQueries();
  window.location.replace(`${ROUTES.TILL}?revoked=1`);
}
