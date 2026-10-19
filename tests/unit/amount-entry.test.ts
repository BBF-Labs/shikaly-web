import { expect, test } from "@playwright/test";

import {
  addToAmountEntry,
  amountEntryToMinor,
  appendAmountKey,
  applyAmountKey,
  denominationLabel,
  minorToAmountEntry,
  minorToAmountString,
  parseAmountToMinor,
  quickTenderAmounts,
} from "@/lib";
import { needsExpiredOverride } from "@/lib/pos-policy";

test.describe("typed amounts follow the currency exponent", () => {
  test("two-decimal currencies keep the old behaviour", () => {
    expect(amountEntryToMinor("150.5")).toBe(15050);
    expect(minorToAmountEntry(15050)).toBe("150.5");
    expect(applyAmountKey("1.2", "5")).toBe("1.25");
    expect(applyAmountKey("1.25", "5")).toBe("1.25");
    expect(addToAmountEntry("", 5000)).toBe("50");
  });

  test("a zero-decimal currency takes no decimal point and no fraction", () => {
    expect(applyAmountKey("15", ".", 0)).toBe("15");
    expect(amountEntryToMinor("1500", 0)).toBe(1500);
    expect(minorToAmountEntry(1500, 0)).toBe("1500");
    expect(parseAmountToMinor("1500", 0)).toBe(1500);
    expect(appendAmountKey("12", ".", 0)).toBe("12");
  });

  test("tender keypad parses and prints with the exponent", () => {
    expect(parseAmountToMinor("100.4")).toBe(10040);
    expect(minorToAmountString(10040)).toBe("100.4");
    expect(appendAmountKey("1.2", "5", 2)).toBe("1.25");
    expect(appendAmountKey("1.25", "5", 2)).toBe("1.25");
    expect(appendAmountKey("1", "00", 2)).toBe("100");
  });

  test("quick tender amounts scale with the exponent", () => {
    expect(quickTenderAmounts(1250)).toContain(1250);
    expect(quickTenderAmounts(1250, 0)).toContain(1250);
    expect(quickTenderAmounts(0)).toEqual([]);
  });

  test("denomination labels come from the business currency", () => {
    expect(denominationLabel(20000, "GHS")).toBe("GH₵200");
    expect(denominationLabel(50, "GHS")).toBe("GH₵0.50");
    expect(denominationLabel(20000, null)).toBe("—");
  });
});

test.describe("expired-item override", () => {
  const expired = { batch: { batch_number: "B1", expires_on: "2020-01-01" }, is_regulated: true } as never;

  test("only blocks when the business has the expiry_block capability", () => {
    expect(needsExpiredOverride(expired, "2026-10-19", true)).toBe(true);
    expect(needsExpiredOverride(expired, "2026-10-19", false)).toBe(false);
  });
});
