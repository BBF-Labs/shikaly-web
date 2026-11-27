"use client";

import { isServer, MutationCache, onlineManager, QueryClient } from "@tanstack/react-query";

import { getErrorStatus } from "./errors";
import { usePlanLimitStore } from "./plan-limit-store";
import { parsePlanLimitError } from "./subscription-billing";

/** Retries after the first failure, so a persistently failing read makes at most 1 + 2 requests. */
const MAX_QUERY_RETRIES = 2;

/** 4xx statuses that can succeed on a later attempt: request timeout and rate limit. */
const RETRYABLE_CLIENT_STATUSES: readonly number[] = [408, 429];

/**
 * The app-wide query `retry` policy. Only failures that can plausibly clear on their own are
 * retried, and at most `MAX_QUERY_RETRIES` times:
 *
 * - no response at all (network error, timeout) and 5xx → retry;
 * - 408 and 429 → retry;
 * - every other 4xx (401, 403, 404, 422, …) → never. Repeating the same request can't change the
 *   answer, and a retried 401 would run the token refresh again (`utils/axios.ts`).
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_QUERY_RETRIES) return false;

  const status = getErrorStatus(error);
  if (status === undefined) return true;
  if (status >= 500) return true;
  return RETRYABLE_CLIENT_STATUSES.includes(status);
}

/** Any write the plan refuses (HTTP 402 `PLAN_LIMIT_REACHED`) opens the one shared upgrade prompt. */
function showPlanLimitPrompt(error: unknown): void {
  const limit = parsePlanLimitError(error);
  if (limit) usePlanLimitStore.getState().show(limit);
}

function makeQueryClient() {
  return new QueryClient({
    mutationCache: new MutationCache({ onError: showPlanLimitPrompt }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        // Long enough that the till's persisted queries (providers/query-provider.tsx) survive to be written to IndexedDB.
        gcTime: 24 * 60 * 60 * 1000,
        retry: shouldRetryQuery,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Shared QueryClient for the browser (and a fresh one per server render).
 * Used by QueryProvider and by session teardown (logout / forced 401).
 */
export function getQueryClient() {
  if (isServer) {
    return makeQueryClient();
  }

  if (!browserQueryClient) {
    // The online manager starts "online" and only learns otherwise from an `offline` event, which an
    // offline reload never fires; seed it from the browser so offline-aware queries know at once.
    if (typeof navigator !== "undefined") onlineManager.setOnline(navigator.onLine);
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}

/**
 * Drop every cached query and mutation owned by the current session. Every
 * logout (`useLogoutMutation`) and the forced-401 teardown (`utils/axios.ts`)
 * call this, for every account, so a later login cannot reuse any identity,
 * tenancy, field, registry, payment, or GIS data from the previous user.
 * In-flight requests are cancelled first so a slow response from the old
 * session can't land after the wipe. User-interface preferences stored
 * outside React Query are preserved.
 *
 * Pass the context client from `useQueryClient()` when calling from a hook;
 * outside React (the axios interceptor) it falls back to the shared browser
 * client, which is the same instance `QueryProvider` hands out.
 */
export function clearSessionQueries(queryClient: QueryClient = getQueryClient()) {
  void queryClient.cancelQueries();
  queryClient.clear();
}
