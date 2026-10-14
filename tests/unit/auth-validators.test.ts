import { expect, test } from "@playwright/test";

import {
  identifierSchema,
  parseAvailableFactors,
  recoveryCodeSchema,
  registerSchema,
  scorePassword,
} from "@/lib/validators";

test.describe("identifierSchema", () => {
  test("accepts an email or a Ghanaian phone number", () => {
    expect(identifierSchema.safeParse("ama@pharmacy.com.gh").success).toBe(true);
    expect(identifierSchema.safeParse("+233 24 000 0000").success).toBe(true);
    expect(identifierSchema.safeParse("0240000000").success).toBe(true);
  });

  test("rejects an empty value, a bare word and a short number", () => {
    expect(identifierSchema.safeParse("").success).toBe(false);
    expect(identifierSchema.safeParse("ama").success).toBe(false);
    expect(identifierSchema.safeParse("12345").success).toBe(false);
  });
});

test("registerSchema requires every field and a valid password", () => {
  const valid = {
    name: "Ama Mensah",
    businessName: "Mensah Pharmacy",
    identifier: "+233 24 000 0000",
    password: "pharmacy2026",
  };
  expect(registerSchema.safeParse(valid).success).toBe(true);
  expect(registerSchema.safeParse({ ...valid, password: "short" }).success).toBe(false);
  expect(registerSchema.safeParse({ ...valid, businessName: " " }).success).toBe(false);
});

test("recoveryCodeSchema takes printed codes with or without a dash", () => {
  expect(recoveryCodeSchema.safeParse({ code: "ABCD-1234" }).success).toBe(true);
  expect(recoveryCodeSchema.safeParse({ code: "abcd1234ef" }).success).toBe(true);
  expect(recoveryCodeSchema.safeParse({ code: "123" }).success).toBe(false);
  expect(recoveryCodeSchema.safeParse({ code: "ABCD-12$4" }).success).toBe(false);
});

test.describe("scorePassword", () => {
  test("is 0 for nothing and 1 for a password the schema rejects", () => {
    expect(scorePassword("")).toBe(0);
    expect(scorePassword("abc")).toBe(1);
    expect(scorePassword("onlyletters")).toBe(1);
  });

  test("is 2 for a valid password and 3 for a long, varied one", () => {
    expect(scorePassword("pharmacy1")).toBe(2);
    expect(scorePassword("pharmacy2026")).toBe(2);
    expect(scorePassword("Pharmacy2026")).toBe(3);
    expect(scorePassword("pharmacy-2026")).toBe(3);
  });
});

test("parseAvailableFactors keeps only known factors from a list or a string", () => {
  expect(parseAvailableFactors(["totp", "passkey", "carrier_pigeon"])).toEqual(["totp", "passkey"]);
  expect(parseAvailableFactors("totp, recovery_code")).toEqual(["totp", "recovery_code"]);
  expect(parseAvailableFactors(null)).toEqual([]);
});
