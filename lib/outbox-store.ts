"use client";

import { create } from "zustand";

import type { IOutboxEntry } from "@/interface";

import { normalizeQueue } from "./offline-queue";
import { getTillMeta, isTillDbAvailable, listOutbox, replaceOutbox, setTillMeta } from "./till-db";

const CHANNEL_NAME = "shikaly-till-outbox";

interface OutboxState {
  entries: IOutboxEntry[];
  loaded: boolean;
  lastSyncAt: string | null;
  load: () => Promise<IOutboxEntry[]>;
  update: (change: (current: IOutboxEntry[]) => IOutboxEntry[]) => Promise<IOutboxEntry[]>;
  enqueue: (entry: IOutboxEntry) => Promise<void>;
  markSynced: (at: string) => Promise<void>;
  reset: () => void;
}

let channel: BroadcastChannel | null = null;

function broadcast() {
  try {
    channel?.postMessage("changed");
  } catch {
    channel = null;
  }
}

async function readAll(): Promise<{ entries: IOutboxEntry[]; lastSyncAt: string | null }> {
  if (!isTillDbAvailable()) return { entries: [], lastSyncAt: null };
  try {
    const [entries, lastSyncAt] = await Promise.all([listOutbox(), getTillMeta("last_sync_at")]);
    return { entries: normalizeQueue(entries), lastSyncAt };
  } catch {
    return { entries: [], lastSyncAt: null };
  }
}

let writes: Promise<unknown> = Promise.resolve();

export const useOutboxStore = create<OutboxState>((set, get) => ({
  entries: [],
  loaded: false,
  lastSyncAt: null,

  load: async () => {
    const { entries, lastSyncAt } = await readAll();
    set({ entries, lastSyncAt, loaded: true });
    return entries;
  },

  update: async (change) => {
    if (!get().loaded) await get().load();
    const next = change(get().entries);
    set({ entries: next });
    writes = writes.then(() => replaceOutbox(next)).catch(() => undefined);
    await writes;
    broadcast();
    return next;
  },

  enqueue: async (entry) => {
    await get().update((current) => [...current.filter((item) => item.operationId !== entry.operationId), entry]);
  },

  markSynced: async (at) => {
    set({ lastSyncAt: at });
    if (isTillDbAvailable()) await setTillMeta("last_sync_at", at).catch(() => undefined);
    broadcast();
  },

  reset: () => set({ entries: [], loaded: true, lastSyncAt: null }),
}));

if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
  channel = new BroadcastChannel(CHANNEL_NAME);
  channel.onmessage = () => {
    void useOutboxStore.getState().load();
  };
}
