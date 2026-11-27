"use client";

import { useSyncExternalStore } from "react";

import { pingApiRequest } from "@/services/health.service";

const RECHECK_MS = 5000;

// `navigator.onLine` turns true as soon as a network is back, before the API answers; after an
// `online` event the till stays offline until a health ping gets through.
let apiConfirmed = true;
let recheckTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function confirmApi() {
  if (recheckTimer) clearTimeout(recheckTimer);
  recheckTimer = null;
  void pingApiRequest().then((reachable) => {
    if (!navigator.onLine) return;
    if (reachable) {
      apiConfirmed = true;
      notify();
    } else {
      recheckTimer = setTimeout(confirmApi, RECHECK_MS);
    }
  });
}

function handleOnline() {
  apiConfirmed = false;
  notify();
  confirmApi();
}

function handleOffline() {
  if (recheckTimer) clearTimeout(recheckTimer);
  recheckTimer = null;
  notify();
}

function subscribe(onChange: () => void) {
  if (listeners.size === 0) {
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
  }
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0) {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    }
  };
}

const getSnapshot = () => navigator.onLine && apiConfirmed;
/** The server render assumes online, so nothing flashes an offline banner before hydration. */
const getServerSnapshot = () => true;

/** Whether the till can reach the API: the browser is online and, after a reconnect, a health ping got through. */
export function useNetworkStatus(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
