/**
 * Paths into the single `shikaly` localStorage object (see
 * `lib/local-storage.ts`) — not top-level localStorage keys.
 */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: "auth.access_token",
  REFRESH_TOKEN: "auth.refresh_token",
  MFA_STATE: "auth.mfa_state",
  SCOPE_STATE: "tenancy.scope",
  THEME_PREFERENCE: "ui.theme",
  SIDEBAR_COLLAPSED: "ui.sidebar_collapsed",
} as const;
