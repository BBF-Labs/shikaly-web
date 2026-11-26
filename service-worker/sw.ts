/// <reference lib="webworker" />
import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from "serwist";
import { CacheFirst, ExpirationPlugin, NetworkFirst, NetworkOnly, Serwist, StaleWhileRevalidate } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;
declare const process: { env: { NODE_ENV?: string } };

const DAY_SECONDS = 24 * 60 * 60;
// Bump to replace every installed worker and drop its page caches (v2: older workers sent every page to /till).
const CACHE_VERSION = "v2";
const TILL_SHELL = "/till";
const POS_SHELL = "/pos";

function isUnder(pathname: string, root: string): boolean {
  return pathname === root || pathname.startsWith(`${root}/`);
}

// The API is another origin and every response is scoped to a signed-in person, so it is never
// cached or even routed here: API requests go straight to the network, and the till keeps its own
// data in IndexedDB.
const productionCaching: RuntimeCaching[] = [
  {
    matcher: ({ request, sameOrigin }) => sameOrigin && request.mode === "navigate",
    handler: new NetworkFirst({
      cacheName: `pages-${CACHE_VERSION}`,
      networkTimeoutSeconds: 4,
      plugins: [new ExpirationPlugin({ maxEntries: 64, maxAgeSeconds: 7 * DAY_SECONDS })],
    }),
  },
  {
    matcher: ({ request, sameOrigin }) => sameOrigin && request.headers.get("RSC") === "1",
    handler: new NetworkFirst({
      cacheName: `pages-rsc-${CACHE_VERSION}`,
      networkTimeoutSeconds: 4,
      plugins: [new ExpirationPlugin({ maxEntries: 128, maxAgeSeconds: 7 * DAY_SECONDS })],
    }),
  },
  {
    matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/_next/static/"),
    handler: new CacheFirst({
      cacheName: `next-static-${CACHE_VERSION}`,
      plugins: [new ExpirationPlugin({ maxEntries: 512, maxAgeSeconds: 30 * DAY_SECONDS })],
    }),
  },
  {
    matcher: ({ request, sameOrigin }) =>
      sameOrigin && ["font", "image", "audio", "style", "script", "manifest"].includes(request.destination),
    handler: new StaleWhileRevalidate({
      cacheName: `static-assets-${CACHE_VERSION}`,
      plugins: [new ExpirationPlugin({ maxEntries: 256, maxAgeSeconds: 30 * DAY_SECONDS })],
    }),
  },
  {
    matcher: ({ request, sameOrigin }) => !sameOrigin && (request.destination === "image" || request.destination === "font"),
    handler: new StaleWhileRevalidate({
      cacheName: `remote-media-${CACHE_VERSION}`,
      plugins: [new ExpirationPlugin({ maxEntries: 400, maxAgeSeconds: 14 * DAY_SECONDS })],
    }),
  },
  { matcher: ({ sameOrigin }) => sameOrigin, method: "GET", handler: new NetworkOnly() },
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: process.env.NODE_ENV === "production" ? productionCaching : [{ matcher: ({ sameOrigin }) => sameOrigin, handler: new NetworkOnly() }],
  // Only the till's own pages fall back to a till shell. Any other page that fails to load gets the
  // browser's own error, never the till.
  fallbacks: {
    entries: [
      {
        url: POS_SHELL,
        matcher: ({ request }) => request.destination === "document" && isUnder(new URL(request.url).pathname, POS_SHELL),
      },
      {
        url: TILL_SHELL,
        matcher: ({ request }) => request.destination === "document" && isUnder(new URL(request.url).pathname, TILL_SHELL),
      },
    ],
  },
});

serwist.addEventListeners();

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !key.endsWith(`-${CACHE_VERSION}`) && !key.startsWith("serwist-"))
          .map((key) => caches.delete(key)),
      ),
    ),
  );
});

interface IPushPayload {
  title?: string;
  body?: string;
  url?: string;
}

self.addEventListener("push", (event) => {
  let data: IPushPayload = {};
  try {
    data = event.data ? (event.data.json() as IPushPayload) : {};
  } catch {
    data = {};
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "Shikaly", {
      body: data.body || "",
      icon: "/icon.png",
      badge: "/icon.png",
      data: { url: data.url || "/dashboard" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data as { url?: string } | null)?.url || "/dashboard";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const client of windows) {
        if ("focus" in client) {
          void client.navigate(url);
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
