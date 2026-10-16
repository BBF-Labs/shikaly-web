/**
 * The till's PIN keypad rules (C1). Cashier PINs are 4–6 digits (§21.4; the backend accepts 4–8).
 * A business may fix the length, in which case the keypad submits on the last digit; otherwise the
 * cashier presses Enter. Repeated wrong PINs lock the keypad for a while, on top of whatever the
 * backend's own rate limiter does.
 */
export const PIN_RULES = {
  MIN_LENGTH: 4,
  MAX_LENGTH: 6,
  /** Wrong PINs in a row before the keypad locks. */
  MAX_FAILED_ATTEMPTS: 5,
  LOCKOUT_SECONDS: 30,
} as const;

/** A business's configured PIN length, or null when it's missing or outside 4–6 (any length in range). */
export function normalizePinLength(length: number | null | undefined): number | null {
  if (typeof length !== "number" || !Number.isInteger(length)) return null;
  return length >= PIN_RULES.MIN_LENGTH && length <= PIN_RULES.MAX_LENGTH ? length : null;
}

/** The most digits the keypad accepts: the configured length, else the maximum. */
export function maxPinLength(configuredLength: number | null): number {
  return normalizePinLength(configuredLength) ?? PIN_RULES.MAX_LENGTH;
}

/** The PIN after one more digit; anything that isn't a single digit, or past the limit, is ignored. */
export function appendPinDigit(pin: string, digit: string, configuredLength: number | null): string {
  if (!/^\d$/.test(digit)) return pin;
  return pin.length >= maxPinLength(configuredLength) ? pin : `${pin}${digit}`;
}

/** Whether the PIN is long enough to send. */
export function isCompletePin(pin: string, configuredLength: number | null): boolean {
  if (!/^\d+$/.test(pin)) return false;
  const fixed = normalizePinLength(configuredLength);
  if (fixed !== null) return pin.length === fixed;
  return pin.length >= PIN_RULES.MIN_LENGTH && pin.length <= PIN_RULES.MAX_LENGTH;
}

/** Whether this digit should send the PIN straight away: only when the business fixes the length. */
export function shouldAutoSubmit(pin: string, configuredLength: number | null): boolean {
  return normalizePinLength(configuredLength) !== null && isCompletePin(pin, configuredLength);
}

/** Wrong PINs left before the keypad locks. */
export function attemptsLeft(failedAttempts: number): number {
  return Math.max(0, PIN_RULES.MAX_FAILED_ATTEMPTS - failedAttempts);
}

/** When the keypad unlocks (epoch ms) after this many wrong PINs in a row, or null if it stays open. */
export function lockoutUntil(failedAttempts: number, nowMs: number): number | null {
  return failedAttempts >= PIN_RULES.MAX_FAILED_ATTEMPTS ? nowMs + PIN_RULES.LOCKOUT_SECONDS * 1000 : null;
}

/** Whole seconds until a stored lockout ends; 0 when there is none or it has passed. */
export function lockoutSecondsLeft(lockedUntilMs: number | null, nowMs: number): number {
  if (!lockedUntilMs) return 0;
  return Math.max(0, Math.ceil((lockedUntilMs - nowMs) / 1000));
}

/** A business code as typed: upper-case letters, digits and dashes only (the store setup's format). */
export function normalizeBusinessCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9-]/g, "");
}
