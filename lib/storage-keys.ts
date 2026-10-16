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
  /** This browser's till pairing (`IPairedDevice`). Survives sign-out: the till stays paired. */
  POS_DEVICE: "pos.device",
  /** When the PIN keypad unlocks again after too many wrong PINs (epoch ms), so a reload can't skip the wait. */
  POS_PIN_LOCKED_UNTIL: "pos.pin_locked_until",
  /** Sales rung up while the till was offline, waiting to sync (`IPosQueuedSale[]`). */
  POS_OFFLINE_QUEUE: "pos.offline_queue",
} as const;
