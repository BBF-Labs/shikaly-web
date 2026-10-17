"use client";

import { ROUTES } from "./constants";
import { useAuthStore } from "./auth-store";
import { clearSessionQueries } from "./query-client";

const AUTH_PATHS: readonly string[] = [
  ROUTES.SIGN_IN,
  ROUTES.SIGN_UP,
  ROUTES.SIGN_UP_VERIFY,
  ROUTES.MFA,
  ROUTES.CASHIER_PIN_SIGN_IN,
  "/auth/callback",
];

/**
 * Validates that a target URL is a safe internal relative path and not an authentication route.
 * Prevents open redirect attacks and recursive auth redirect loops.
 */
export function getSafeRedirectUrl(target?: string | null): string | null {
  if (!target || typeof target !== "string") return null;

  const trimmed = target.trim();

  // Must begin with a single slash, never protocol-relative ("//") or backslash ("/\")
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return null;
  }

  // Avoid redirect loops by disallowing auth routes as redirect destinations
  const pathOnly = trimmed.split("?")[0]?.split("#")[0] ?? "";

  // The store onboarding wizard is an authenticated post-signup destination, not an auth loop
  if (pathOnly === ROUTES.SIGN_UP_STORE || pathOnly.startsWith(`${ROUTES.SIGN_UP_STORE}/`)) {
    return trimmed;
  }

  const isAuthRoute = AUTH_PATHS.some((authPath) => pathOnly === authPath || pathOnly.startsWith(`${authPath}/`));
  if (isAuthRoute) {
    return null;
  }

  return trimmed;
}

export interface AuthFailureOptions {
  /** Explicit redirect target. If omitted, captures current window pathname and search query. */
  redirectUrl?: string | null;
  /** Whether session expired (defaults to true). Appends expired=1 to prompt notification banner. */
  expired?: boolean;
}

/**
 * Central global handler for session expirations and authentication failures across pages and interceptors.
 * Clears stored credentials, resets the query cache, and smoothly redirects to sign-in while preserving
 * the return URL destination so the user resumes work right where they left off.
 */
export function handleAuthFailure(options: AuthFailureOptions = {}): string {
  const { redirectUrl, expired = true } = options;

  // 1. Wipe credentials and tenant sessions
  useAuthStore.getState().clearAuth();
  clearSessionQueries();

  // 2. Resolve safe target destination
  let targetPath: string | null = getSafeRedirectUrl(redirectUrl);

  if (!targetPath && typeof window !== "undefined") {
    const currentLoc = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    targetPath = getSafeRedirectUrl(currentLoc);
  }

  // 3. Build sign-in target with parameters
  const params = new URLSearchParams();
  if (targetPath) {
    params.set("redirect", targetPath);
  }
  if (expired) {
    params.set("expired", "1");
  }

  const queryStr = params.toString();
  const destination = queryStr ? `${ROUTES.SIGN_IN}?${queryStr}` : ROUTES.SIGN_IN;

  // 4. Perform browser navigation if in client runtime
  if (typeof window !== "undefined") {
    window.location.replace(destination);
  }

  return destination;
}
