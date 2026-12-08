import { getErrorCode, getErrorStatus } from "./errors";

export const AUTH_REFRESH_LOCK = "auth-refresh";

// Codes the refresh endpoint answers with when the refresh token itself is no good.
export const REFRESH_REJECTION_CODES: readonly string[] = [
  "TOKEN_REUSE_DETECTED",
  "ACCOUNT_SUSPENDED",
  "UNAUTHENTICATED",
  "REFRESH_TOKEN_INVALID",
  "REFRESH_TOKEN_EXPIRED",
];

// Only a 401/403 carrying an auth code (or no code at all) ends the session; a network error,
// timeout or 5xx keeps the tokens so the next request can try again.
export function isRefreshRejected(error: unknown): boolean {
  const status = getErrorStatus(error);
  if (status !== 401 && status !== 403) return false;
  const code = getErrorCode(error);
  return code === undefined || REFRESH_REJECTION_CODES.includes(code);
}

interface LockManagerLike {
  request<T>(name: string, callback: () => Promise<T>): Promise<Awaited<T>>;
}

let inFlight: Promise<unknown> | null = null;

// One refresh at a time: across tabs through the Web Locks API, else one promise per tab.
export function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  if (inFlight) return inFlight as Promise<T>;
  const locks =
    typeof navigator !== "undefined"
      ? (navigator as Navigator & { locks?: LockManagerLike }).locks
      : undefined;
  const run = locks ? (locks.request(AUTH_REFRESH_LOCK, task) as Promise<T>) : task();
  const shared = run.finally(() => {
    inFlight = null;
  });
  inFlight = shared;
  return shared;
}

export function bearerToken(authorization: unknown): string | null {
  if (typeof authorization !== "string") return null;
  return authorization.startsWith("Bearer ") ? authorization.slice("Bearer ".length) : null;
}
