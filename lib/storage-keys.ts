/**
 * Paths into the single `shikaly` localStorage object (see
 * `lib/local-storage.ts`) — not top-level localStorage keys.
 */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: "auth.access_token",
  REFRESH_TOKEN: "auth.refresh_token",
  /** Set when a till or the back office is locked; any sign-in clears it. */
  TILL_LOCKED: "auth.till_locked",
  MFA_STATE: "auth.mfa_state",
  SCOPE_STATE: "tenancy.scope",
  THEME_PREFERENCE: "ui.theme",
  SIDEBAR_COLLAPSED: "ui.sidebar_collapsed",
  /** Sidebar shell presentation: full height straight vs floating curved card. */
  SIDEBAR_STYLE: "ui.sidebar_style",
  /** Navigation tab items presentation: direct flat list vs collapsible workflow categories. */
  NAV_ITEMS_STYLE: "ui.nav_items_style",
  /** Brand accent palette theme identifier or custom hex code. */
  THEME_ACCENT: "ui.theme_accent",
  /** High contrast register mode for low-light shop environments. */
  HIGH_CONTRAST: "ui.high_contrast",
  /** Stable terminal UUID generated for unpaired browser till sessions. */
  BROWSER_TERMINAL_ID: "pos.browser_terminal_id",
  /** When each locked phone's PIN unlocks again on this till, `{ [e164]: epoch ms }`: display only, the server owns the lockout. */
  POS_PIN_LOCKED_UNTIL: "pos.pin_locked_until",
  /** Wrong offline PINs per phone on this till, `{ [e164]: count }` (the till enforces the offline lockout itself). */
  POS_OFFLINE_PIN_FAILURES: "pos.offline_pin_failures",
  /** The cashier signed in offline with a PIN (no server session): `IOfflineCashier`. */
  POS_OFFLINE_SESSION: "pos.offline_session",
  // This till's sound effects (`ISoundSettings`): mute and volume.
  POS_SOUND: "pos.sound",
  PASSKEY_NUDGE_SNOOZED_UNTIL: "auth.passkey_nudge_snoozed_until",
} as const;
