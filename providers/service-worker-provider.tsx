"use client";

import { SerwistProvider } from "@serwist/turbopack/react";

export const SERVICE_WORKER_URL = "/serwist/sw.js";

// Registered on every page at start-up: it caches the app shell for offline tills and carries the
// push handlers. A reload when the network returns would throw away a cashier's cart, so it's off.
export function ServiceWorkerProvider({ children }: { children: React.ReactNode }) {
  return (
    <SerwistProvider swUrl={SERVICE_WORKER_URL} reloadOnOnline={false} cacheOnNavigation>
      {children}
    </SerwistProvider>
  );
}
