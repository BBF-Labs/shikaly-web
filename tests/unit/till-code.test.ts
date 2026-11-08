import { expect, test } from "@playwright/test";

import {
  formatPairingCode,
  isCompletePairingCode,
  normalizePairingCode,
  pairingCodeGroups,
  tillClaimUrl,
} from "@/lib";

test.describe("till pairing codes", () => {
  test("upper-cases and drops spaces, dashes and look-alike characters", () => {
    expect(normalizePairingCode(" abcd-2345 ")).toBe("ABCD2345");
    expect(normalizePairingCode("ab cd 23 45")).toBe("ABCD2345");
    expect(normalizePairingCode("O0I1L-ABCD")).toBe("ABCD");
  });

  test("never keeps more than eight characters", () => {
    expect(normalizePairingCode("ABCD2345XYZ")).toBe("ABCD2345");
  });

  test("is complete only at eight valid characters", () => {
    expect(isCompletePairingCode("ABCD-234")).toBe(false);
    expect(isCompletePairingCode("abcd-2345")).toBe(true);
  });

  test("formats as two groups of four", () => {
    expect(formatPairingCode("abcd2345")).toBe("ABCD-2345");
    expect(formatPairingCode("abc")).toBe("ABC");
    expect(pairingCodeGroups("ABCD2345")).toEqual(["ABCD", "2345"]);
  });

  test("builds the QR link to the till page with the code", () => {
    expect(tillClaimUrl("https://shikaly.app/", "abcd-2345")).toBe("https://shikaly.app/till?code=ABCD2345");
  });
});
