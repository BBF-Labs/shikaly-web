import { expect, test } from "@playwright/test";

import type { ITillStoredSection } from "@/interface";
import {
  clearOfflinePinFailures,
  createOfflinePinVerifier,
  createOutboxEntry,
  DEFAULT_OFFLINE_HOURS,
  isOfflineSignInExpired,
  OFFLINE_PIN_LOCKOUT,
  recordOfflinePinFailure,
  resolveOfflineHours,
  resolveOfflineSalt,
  staffLoginEntryFor,
  verifyServerPinHash,
  toSyncOperation,
  verifyOfflinePin,
  type TOfflinePinFailures,
} from "@/lib";

const PHONE = "+233244123456";

function section(name: ITillStoredSection["section"], data: Record<string, unknown>): ITillStoredSection {
  return { section: name, version: "v1", data, fetched_at: "2026-10-30T08:00:00.000Z" };
}

async function verifierFor(pin: string, salt = "device-salt") {
  return createOfflinePinVerifier({
    pin,
    offlineSalt: salt,
    phone: PHONE,
    userId: "user-1",
    name: "Ama",
    authorities: [],
    now: "2026-10-30T08:00:00.000Z",
  });
}

test.describe("offline PIN verifier", () => {
  test("accepts the PIN it was made from and never stores the PIN", async () => {
    const verifier = await verifierFor("4821");
    expect(verifier.hash).not.toContain("4821");
    expect(await verifyOfflinePin(verifier, "4821", "device-salt")).toBe(true);
  });

  test("rejects a wrong PIN, another device's salt and another phone", async () => {
    const verifier = await verifierFor("4821");
    expect(await verifyOfflinePin(verifier, "4822", "device-salt")).toBe(false);
    expect(await verifyOfflinePin(verifier, "4821", "other-device")).toBe(false);
    expect(await verifyOfflinePin({ ...verifier, phone: "+233200000000" }, "4821", "device-salt")).toBe(false);
  });

  test("reads the salt from a bootstrap section before the pairing", () => {
    expect(resolveOfflineSalt("from-claim", [section("staff_login", { offline_salt: "from-bootstrap" })])).toBe("from-bootstrap");
    expect(resolveOfflineSalt("from-claim", [section("staff_login", { staff: [] })])).toBe("from-claim");
    expect(resolveOfflineSalt(null, [])).toBeNull();
  });
});

test.describe("offline sign-in expiry", () => {
  const lastOnline = "2026-10-30T08:00:00.000Z";
  const at = (hours: number) => Date.parse(lastOnline) + hours * 60 * 60 * 1000;

  test("allows sign-in until offline_hours have passed since the last online contact", () => {
    expect(isOfflineSignInExpired(lastOnline, 12, at(11.9))).toBe(false);
    expect(isOfflineSignInExpired(lastOnline, 12, at(12.1))).toBe(true);
  });

  test("refuses when the till never reached the server", () => {
    expect(isOfflineSignInExpired(null, 12, at(0))).toBe(true);
  });

  test("uses the business's offline_hours, else 12", () => {
    expect(resolveOfflineHours([section("settings_tax", { offline_hours: 4 })])).toBe(4);
    expect(resolveOfflineHours([section("settings_tax", {})])).toBe(DEFAULT_OFFLINE_HOURS);
  });
});

test.describe("offline PIN lockout", () => {
  test("locks the phone for the server's lockout after the fifth wrong PIN", () => {
    let failures: TOfflinePinFailures = {};
    for (let attempt = 1; attempt < OFFLINE_PIN_LOCKOUT.MAX_ATTEMPTS; attempt += 1) {
      const result = recordOfflinePinFailure(failures, PHONE);
      expect(result.lockSeconds).toBe(0);
      expect(result.attemptsRemaining).toBe(OFFLINE_PIN_LOCKOUT.MAX_ATTEMPTS - attempt);
      failures = result.failures;
    }
    const locked = recordOfflinePinFailure(failures, PHONE);
    expect(locked.lockSeconds).toBe(15 * 60);
    expect(locked.failures[PHONE]).toBeUndefined();
  });

  test("counts each phone on its own and clears on success", () => {
    const one = recordOfflinePinFailure({}, PHONE).failures;
    const two = recordOfflinePinFailure(one, "+233200000000").failures;
    expect(two).toEqual({ [PHONE]: 1, "+233200000000": 1 });
    expect(clearOfflinePinFailures(two, PHONE)).toEqual({ "+233200000000": 1 });
  });
});

test.describe("offline session stamping", () => {
  test("operations queued in an offline sign-in carry offline_session", () => {
    const base = { operationId: "op-1", kind: "shift_close" as const, payload: { counted_cash_minor: 100 }, queuedAt: "2026-10-30T09:00:00.000Z", cashierUserId: "user-1" };
    expect(toSyncOperation(createOutboxEntry({ ...base, offlineSession: true })).payload).toMatchObject({ offline_session: true, cashier_user_id: "user-1" });
    expect(toSyncOperation(createOutboxEntry(base)).payload).not.toHaveProperty("offline_session");
  });
});

test("server PIN hash: argon2id and bcrypt verify offline, wrong PIN rejected", async () => {
  const { argon2id } = await import("hash-wasm");
  const { hash } = await import("bcryptjs");
  const salt = new Uint8Array(16).fill(7);
  const argon = await argon2id({ password: "4321", salt, parallelism: 1, iterations: 2, memorySize: 1024, hashLength: 32, outputType: "encoded" });
  expect(await verifyServerPinHash("4321", argon)).toBe(true);
  expect(await verifyServerPinHash("0000", argon)).toBe(false);
  const bcrypt = (await hash("4321", 4)).replace("$2b$", "$2y$");
  expect(await verifyServerPinHash("4321", bcrypt)).toBe(true);
  expect(await verifyServerPinHash("0000", bcrypt)).toBe(false);
  expect(await verifyServerPinHash("4321", "garbage")).toBe(false);
});

test("staff login entry needs a pin_hash and matches by phone", () => {
  const staff = [{ user_id: "u1", display_name: "Abena", phone: PHONE, pin_hash: "$2y$x", authorities: [] }, { user_id: "u2", phone: "+2330", authorities: [] }];
  const sections = [section("staff_login", { staff })];
  expect(staffLoginEntryFor(sections, PHONE)?.user_id).toBe("u1");
  expect(staffLoginEntryFor(sections, "+2330")).toBeNull();
  expect(staffLoginEntryFor(sections, "+999")).toBeNull();
});
