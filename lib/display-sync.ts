import type { IDisplayState } from "@/interface";

const CHANNEL = "shikaly-customer-display";

export type TDisplaySyncMessage =
  | { type: "state"; state: IDisplayState }
  | { type: "close" }
  | { type: "hello" }
  | { type: "attach"; token: string; channel: string };

/** Tells every customer-screen tab on this device what to show, without waiting for the server. */
export function postDisplaySync(message: TDisplaySyncMessage): void {
  try {
    const channel = new BroadcastChannel(CHANNEL);
    channel.postMessage(message);
    channel.close();
  } catch {
    // Browsers without BroadcastChannel still follow the till through the server.
  }
}

export function listenDisplaySync(handler: (message: TDisplaySyncMessage) => void): () => void {
  try {
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event: MessageEvent<TDisplaySyncMessage>) => handler(event.data);
    return () => channel.close();
  } catch {
    return () => undefined;
  }
}
