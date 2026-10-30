"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";

import { getPushKeyRequest, removePushSubscriptionRequest, savePushSubscriptionRequest } from "@/services/notifications.service";

export type TPushState = "unsupported" | "unavailable" | "blocked" | "off" | "on";

function toUint8Array(base64Url: string): Uint8Array<ArrayBuffer> {
  const padded = base64Url.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(base64Url.length / 4) * 4, "=");
  const raw = window.atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let index = 0; index < raw.length; index += 1) bytes[index] = raw.charCodeAt(index);
  return bytes;
}

function isSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

/** Turns browser alerts on or off for this device. */
export function usePushAlerts() {
  const key = useQuery({ queryKey: ["push-key"], queryFn: getPushKeyRequest, staleTime: 5 * 60_000, retry: false });
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission>("default");

  useEffect(() => {
    if (!isSupported()) return;
    setPermission(Notification.permission);
    void navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => setSubscribed(!!subscription));
  }, []);

  const state: TPushState = !isSupported()
    ? "unsupported"
    : key.data && !key.data.enabled
      ? "unavailable"
      : permission === "denied"
        ? "blocked"
        : subscribed
          ? "on"
          : "off";

  const enable = useCallback(async () => {
    if (!key.data?.enabled) return;
    setBusy(true);
    setError(null);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") return;
      // The app registers the service worker at start-up (providers/service-worker-provider.tsx).
      const registration = await navigator.serviceWorker.ready;
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toUint8Array(key.data.public_key) }));
      await savePushSubscriptionRequest(subscription.toJSON());
      setSubscribed(true);
    } catch {
      setError("We couldn't turn alerts on for this device. Please try again.");
    } finally {
      setBusy(false);
    }
  }, [key.data]);

  const disable = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        await removePushSubscriptionRequest(subscription.endpoint);
        await subscription.unsubscribe();
      }
      setSubscribed(false);
    } catch {
      setError("We couldn't turn alerts off. Please try again.");
    } finally {
      setBusy(false);
    }
  }, []);

  return { state, busy, error, enable, disable };
}
