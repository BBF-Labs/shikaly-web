import type { IDisplayState } from "@/interface";

const CHANNEL = "shikaly-customer-display";

export type TDisplaySyncMessage =
  | { type: "state"; state: IDisplayState }
  | { type: "unified_state"; mode: "catalog" | "cart"; cart?: unknown }
  | { type: "close" }
  | { type: "hello" }
  | { type: "attach"; token: string; channel: string };

let sharedChannel: BroadcastChannel | null = null;
const listeners = new Set<(message: TDisplaySyncMessage) => void>();

function getSharedChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return null;
  }
  if (!sharedChannel) {
    try {
      sharedChannel = new BroadcastChannel(CHANNEL);
      sharedChannel.onmessage = (event: MessageEvent<TDisplaySyncMessage>) => {
        listeners.forEach((listener) => {
          try {
            listener(event.data);
          } catch (err) {
            console.error("DisplaySync error:", err);
          }
        });
      };
    } catch {
      sharedChannel = null;
    }
  }
  return sharedChannel;
}

export function postDisplaySync(message: TDisplaySyncMessage): void {
  try {
    const channel = getSharedChannel();
    channel?.postMessage(message);
  } catch {
    // Browsers without BroadcastChannel follow the till through the server.
  }
}

export function listenDisplaySync(handler: (message: TDisplaySyncMessage) => void): () => void {
  getSharedChannel();
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
}
