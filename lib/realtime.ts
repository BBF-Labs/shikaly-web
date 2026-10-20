import Echo from "laravel-echo";
import Pusher from "pusher-js";

import type { TRealtimeStatus } from "@/interface";
import { CONFIG } from "@/utils/config";

import { NOTIFICATION_ENDPOINTS } from "./api-endpoints";

export type TRealtimeEcho = Echo<"reverb">;

export interface IRealtimeSnapshot {
  client: TRealtimeEcho | null;
  status: TRealtimeStatus;
}

const DISABLED_SNAPSHOT: IRealtimeSnapshot = { client: null, status: "disabled" };

let snapshot: IRealtimeSnapshot = DISABLED_SNAPSHOT;
let activeToken: string | null = null;
let stopWatching: (() => void) | null = null;
const listeners = new Set<() => void>();

function publish(next: IRealtimeSnapshot): void {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

export function isRealtimeConfigured(): boolean {
  return CONFIG.REVERB.APP_KEY !== "";
}

export function getRealtimeSnapshot(): IRealtimeSnapshot {
  return snapshot;
}

export function getServerRealtimeSnapshot(): IRealtimeSnapshot {
  return DISABLED_SNAPSHOT;
}

export function subscribeRealtime(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function toStatus(connection: string): TRealtimeStatus {
  if (connection === "connected") return "connected";
  if (connection === "connecting" || connection === "reconnecting") return "connecting";
  return "disconnected";
}

export function disconnectRealtime(): void {
  stopWatching?.();
  stopWatching = null;
  activeToken = null;
  const client = snapshot.client;
  if (client) {
    client.leaveAllChannels();
    client.disconnect();
  }
  publish(DISABLED_SNAPSHOT);
}

function buildClient(token: string): TRealtimeEcho {
  const tls = CONFIG.REVERB.SCHEME === "https";
  return new Echo({
    broadcaster: "reverb",
    Pusher,
    key: CONFIG.REVERB.APP_KEY,
    wsHost: CONFIG.REVERB.HOST,
    wsPort: CONFIG.REVERB.PORT,
    wssPort: CONFIG.REVERB.PORT,
    forceTLS: tls,
    enabledTransports: ["ws", "wss"],
    authEndpoint: `${CONFIG.API_BASE_URL}${NOTIFICATION_ENDPOINTS.broadcastAuth}`,
    auth: { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } },
    withoutInterceptors: true,
  });
}

export function connectRealtime(token: string | null): void {
  if (!token || !isRealtimeConfigured()) {
    if (snapshot.client || activeToken) disconnectRealtime();
    return;
  }
  if (token === activeToken && snapshot.client) return;

  disconnectRealtime();
  activeToken = token;
  const client = buildClient(token);
  stopWatching = client.connector.onConnectionChange((status) => {
    publish({ client, status: toStatus(status) });
  });
  publish({ client, status: toStatus(client.connector.connectionStatus()) });
}
