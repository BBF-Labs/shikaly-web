import { expect, test } from "@playwright/test";

import {
  API_ERROR_CODES,
  appendPinDigit,
  clearPinLockout,
  isCompletePin,
  lockoutSecondsLeft,
  mapPinLoginFailure,
  pinLockoutSecondsLeft,
  recordPinLockout,
  shouldAutoSubmit,
} from "@/lib";

function apiError(status: number, data: Record<string, unknown>) {
  return { response: { status, data } };
}

test.describe("PIN sign-in failures", () => {
  test("maps 401 INVALID_PIN to a wrong PIN with the server's tries left", () => {
    const failure = mapPinLoginFailure(
      apiError(401, { code: API_ERROR_CODES.INVALID_PIN, message: "Invalid PIN.", attempts_remaining: 2 }),
    );
    expect(failure).toEqual({
      kind: "wrong_pin",
      attemptsRemaining: 2,
      message: "Wrong PIN. 2 tries left before this account locks.",
    });
  });

  test("uses the singular for one try and warns at zero", () => {
    expect(mapPinLoginFailure(apiError(401, { code: "INVALID_PIN", attempts_remaining: 1 })).message).toContain("1 try left");
    expect(mapPinLoginFailure(apiError(401, { code: "INVALID_PIN", attempts_remaining: 0 })).message).toContain("about to lock");
  });

  test("still reports a wrong PIN when the server sends no count", () => {
    expect(mapPinLoginFailure(apiError(401, { code: "INVALID_PIN" }))).toEqual({
      kind: "wrong_pin",
      attemptsRemaining: null,
      message: "Wrong PIN. Try again.",
    });
  });

  test("maps 423 PIN_LOCKED to a lockout of retry_after_seconds", () => {
    const failure = mapPinLoginFailure(apiError(423, { code: "PIN_LOCKED", retry_after_seconds: 900 }));
    expect(failure).toMatchObject({ kind: "locked", retryAfterSeconds: 900 });
  });

  test("treats a missing retry time as locked with nothing to count down", () => {
    expect(mapPinLoginFailure(apiError(423, { code: "PIN_LOCKED" }))).toMatchObject({ kind: "locked", retryAfterSeconds: 0 });
  });

  test("leaves other failures to the shared request error copy", () => {
    const failure = mapPinLoginFailure(apiError(500, { message: "Boom" }));
    expect(failure.kind).toBe("other");
    expect(mapPinLoginFailure(new Error("network")).kind).toBe("other");
  });
});

test.describe("PIN lockouts shown on the till", () => {
  const NOW = 1_000_000;

  test("counts down per person, not per till", () => {
    const lockouts = recordPinLockout({}, "u1", 900, NOW);
    expect(pinLockoutSecondsLeft(lockouts, "u1", NOW)).toBe(900);
    expect(pinLockoutSecondsLeft(lockouts, "u1", NOW + 600_000)).toBe(300);
    expect(pinLockoutSecondsLeft(lockouts, "u2", NOW)).toBe(0);
    expect(pinLockoutSecondsLeft(lockouts, null, NOW)).toBe(0);
  });

  test("ends at zero once the time has passed and can be cleared", () => {
    const lockouts = recordPinLockout({ u2: NOW + 5_000 }, "u1", 10, NOW);
    expect(pinLockoutSecondsLeft(lockouts, "u1", NOW + 20_000)).toBe(0);
    expect(clearPinLockout(lockouts, "u1")).toEqual({ u2: NOW + 5_000 });
    expect(lockoutSecondsLeft(null, NOW)).toBe(0);
  });
});

test.describe("PIN keypad rules", () => {
  test("accepts 4 to 6 digits and ignores extra input", () => {
    expect(isCompletePin("1234", null)).toBe(true);
    expect(isCompletePin("123", null)).toBe(false);
    expect(isCompletePin("1234567", null)).toBe(false);
    expect(appendPinDigit("123456", "7", null)).toBe("123456");
    expect(appendPinDigit("12", "x", null)).toBe("12");
  });

  test("submits on the last digit only when the length is fixed", () => {
    expect(shouldAutoSubmit("1234", 4)).toBe(true);
    expect(shouldAutoSubmit("1234", null)).toBe(false);
  });
});
