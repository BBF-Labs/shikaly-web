import type { IDisplayState } from "@/interface";

const CHANNEL = "shikaly-customer-display";

export type TDisplaySyncMessage =
  | { type: "state"; state: IDisplayState }
  | { type: "unified_state"; mode: "catalog" | "cart"; cart?: unknown }
  | { type: "close" }
  | { type: "hello" }
  | { type: "attach"; token: string; channel: string };

const channels = new Map<string, BroadcastChannel>();
const listeners = new Map<string, Set<(message: TDisplaySyncMessage) => void>>();

export function scopedDisplayKey(base: string, sessionId: string | null): string {
  return sessionId ? `${base}_${sessionId}` : base;
}

function getChannel(sessionId: string): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return null;
  }
  const existing = channels.get(sessionId);
  if (existing) return existing;
  try {
    const channel = new BroadcastChannel(scopedDisplayKey(CHANNEL, sessionId));
    channel.onmessage = (event: MessageEvent<TDisplaySyncMessage>) => {
      listeners.get(sessionId)?.forEach((listener) => {
        try {
          listener(event.data);
        } catch (err) {
          console.error("DisplaySync error:", err);
        }
      });
    };
    channels.set(sessionId, channel);
    return channel;
  } catch {
    return null;
  }
}

export function postDisplaySync(sessionId: string | null, message: TDisplaySyncMessage): void {
  if (!sessionId) return;
  try {
    getChannel(sessionId)?.postMessage(message);
  } catch {
    // Browsers without BroadcastChannel follow the till through the server.
  }
}

export function listenDisplaySync(sessionId: string | null, handler: (message: TDisplaySyncMessage) => void): () => void {
  if (!sessionId) return () => undefined;
  getChannel(sessionId);
  const set = listeners.get(sessionId) ?? new Set();
  set.add(handler);
  listeners.set(sessionId, set);
  return () => {
    set.delete(handler);
  };
}
