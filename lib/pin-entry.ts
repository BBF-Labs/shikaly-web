import type { TPinLoginFailure } from "@/interface";

import { API_ERROR_CODES } from "./constants";
import { describeRequestError, getErrorCode } from "./errors";

/**
 * The till's PIN keypad rules (C1). Cashier PINs are 4–6 digits.
 * A business may fix the length, in which case the keypad submits on the last digit; otherwise the
 * cashier presses Enter. The server counts wrong PINs per person and till and answers 423 `PIN_LOCKED`
 * with `retry_after_seconds`; the lockout stored in the browser only keeps the countdown on screen.
 */
export const PIN_RULES = {
  MIN_LENGTH: 4,
  MAX_LENGTH: 6,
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

/** Whole seconds until a stored lockout ends; 0 when there is none or it has passed. */
export function lockoutSecondsLeft(lockedUntilMs: number | null, nowMs: number): number {
  if (!lockedUntilMs) return 0;
  return Math.max(0, Math.ceil((lockedUntilMs - nowMs) / 1000));
}

/** Lockouts shown on this till, keyed by the staff member's id: when each unlocks (epoch ms). */
export type TPinLockouts = Record<string, number>;

export function recordPinLockout(lockouts: TPinLockouts, userId: string, retryAfterSeconds: number, nowMs: number): TPinLockouts {
  return { ...lockouts, [userId]: nowMs + retryAfterSeconds * 1000 };
}

export function clearPinLockout(lockouts: TPinLockouts, userId: string): TPinLockouts {
  return Object.fromEntries(Object.entries(lockouts).filter(([id]) => id !== userId));
}

export function pinLockoutSecondsLeft(lockouts: TPinLockouts, userId: string | null, nowMs: number): number {
  if (!userId) return 0;
  return lockoutSecondsLeft(lockouts[userId] ?? null, nowMs);
}

function readPinErrorNumber(error: unknown, field: "attempts_remaining" | "retry_after_seconds"): number | null {
  const value = (error as { response?: { data?: Record<string, unknown> } } | undefined)?.response?.data?.[field];
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : null;
}

function wrongPinMessage(attemptsRemaining: number | null): string {
  if (attemptsRemaining === null) return "Wrong PIN. Try again.";
  if (attemptsRemaining === 0) return "Wrong PIN. This account is about to lock.";
  return `Wrong PIN. ${attemptsRemaining} ${attemptsRemaining === 1 ? "try" : "tries"} left before this account locks.`;
}

/** Sorts a failed PIN sign-in into wrong PIN (401 `INVALID_PIN`), locked (423 `PIN_LOCKED`) or anything else. */
export function mapPinLoginFailure(error: unknown): TPinLoginFailure {
  const code = getErrorCode(error);
  if (code === API_ERROR_CODES.PIN_LOCKED) {
    const retryAfterSeconds = readPinErrorNumber(error, "retry_after_seconds") ?? 0;
    return { kind: "locked", message: "Too many wrong PINs. Ask your manager if you need in sooner.", retryAfterSeconds };
  }
  if (code === API_ERROR_CODES.INVALID_PIN) {
    const attemptsRemaining = readPinErrorNumber(error, "attempts_remaining");
    return { kind: "wrong_pin", message: wrongPinMessage(attemptsRemaining), attemptsRemaining };
  }
  return { kind: "other", message: describeRequestError(error) };
}
