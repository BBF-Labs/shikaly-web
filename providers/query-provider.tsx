"use client";

import type { Query } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";

import { createQueryCachePersister, getQueryClient } from "@/lib";
import { CONFIG } from "@/utils/config";

// What the till needs to open after an offline reload: who is signed in, the business and its
// capabilities, the branch's catalogue, the shift and reference data. Nothing else is kept on disk.
const PERSISTED_ROOTS = new Set(["identity", "tenancy", "reference", "shifts", "sell", "payment-options"]);
const PERSIST_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const persister = createQueryCachePersister();

function shouldPersist(query: Query): boolean {
  return query.state.status === "success" && PERSISTED_ROOTS.has(String(query.queryKey[0]));
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: PERSIST_MAX_AGE_MS,
        buster: "till-v1",
        dehydrateOptions: { shouldDehydrateQuery: shouldPersist },
      }}
    >
      {children}
      {!CONFIG.IS_PROD && (
        // Bottom-left: the default bottom-right sits on top of the support page's Help launcher.
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      )}
    </PersistQueryClientProvider>
  );
}
