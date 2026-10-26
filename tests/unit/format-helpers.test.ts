import { expect, test } from "@playwright/test";

import {
  currencyExponent,
  currencySymbol,
  formatMoney,
  formatMoneyAmount,
  formatMoneyShort,
  formatSignedMoney,
  parseMoney,
} from "@/lib/money";
import { formatCompactNumber, formatDate, formatDateTime, humanize, optionsFrom, describeVariance, ALL_FILTER_VALUE } from "@/lib/utils";

const SCOPE_ALL_VALUE = ALL_FILTER_VALUE;

const NBSP = /\u00a0/g;
const plain = (text: string) => text.replace(NBSP, " ");

test.describe("formatMoney", () => {
  test("states minor units in the currency's own exponent and symbol", () => {
    expect(plain(formatMoney(9175000, "GHS"))).toBe("₵91,750.00");
    expect(formatMoney(5, "GHS")).toBe("₵0.05");
    expect(formatMoney(12345, "USD")).toBe("$123.45");
  });

  test("a zero-decimal currency does not divide by 100", () => {
    expect(currencyExponent("XOF")).toBe(0);
    expect(plain(formatMoney(1500, "XOF"))).toContain("1,500");
    expect(plain(formatMoney(1500, "XOF"))).not.toContain("15");
  });

  test("an explicit exponent from the reference data wins over Intl", () => {
    expect(formatMoney(1500, "GHS", 0)).toBe("₵1,500");
  });

  test("handles NaN, undefined and null as zero", () => {
    expect(formatMoney(NaN, "GHS")).toBe("₵0.00");
    expect(formatMoney(undefined, "GHS")).toBe("₵0.00");
    expect(formatMoney(null, "USD")).toBe("$0.00");
  });

  test("renders a neutral placeholder, never a guessed symbol, while the currency is unknown", () => {
    expect(formatMoney(1000, null)).toBe("—");
    expect(formatMoney(1000, undefined)).toBe("—");
    expect(formatMoney(1000, "")).toBe("—");
    expect(formatMoney(1000, "not-a-code")).toBe("—");
  });

  test("formatMoneyAmount is the bare number for a column whose header states the unit", () => {
    expect(formatMoneyAmount(9175000, "GHS")).toBe("91,750.00");
    expect(formatMoneyAmount(1500, "XOF")).toBe("1,500");
  });

  test("currencySymbol comes from Intl", () => {
    expect(currencySymbol("GHS")).toBe("₵");
    expect(currencySymbol("USD")).toBe("$");
    expect(currencySymbol(null)).toBe("");
  });
});

test.describe("formatSignedMoney and describeVariance", () => {
  test("puts the sign before the symbol and leaves zero unsigned", () => {
    expect(formatSignedMoney(-40000, "GHS")).toBe("-₵400.00");
    expect(formatSignedMoney(5000, "GHS")).toBe("+₵50.00");
    expect(formatSignedMoney(0, "GHS")).toBe("₵0.00");
  });

  test("describeVariance classifies a minor-unit variance", () => {
    expect(describeVariance(-100)).toEqual({ minor: -100, isNegative: true, isZero: false, isPositive: false });
    expect(describeVariance(0)).toEqual({ minor: 0, isNegative: false, isZero: true, isPositive: false });
    expect(describeVariance(250)).toEqual({ minor: 250, isNegative: false, isZero: false, isPositive: true });
    expect(describeVariance(null)).toBeNull();
    expect(describeVariance(undefined)).toBeNull();
  });
});

test.describe("formatCompactNumber", () => {
  test("formats standard tiers and trims trailing decimal zeroes", () => {
    expect(formatCompactNumber(450)).toBe("450");
    expect(formatCompactNumber(1_500)).toBe("1.5k");
    expect(formatCompactNumber(1_000_000)).toBe("1M");
    expect(formatCompactNumber(2_500_000_000)).toBe("2.5B");
    expect(formatCompactNumber(1_000_000_000_000)).toBe("1T");
  });

  test("supports floats and configurable precision", () => {
    expect(formatCompactNumber(1_234.56)).toBe("1.23k");
    expect(formatCompactNumber(1_234.56, 1)).toBe("1.2k");
    expect(formatCompactNumber(12.3456, 3)).toBe("12.346");
  });

  test("handles zero, negatives, missing values, and NaN", () => {
    expect(formatCompactNumber(0)).toBe("0");
    expect(formatCompactNumber(-1_500)).toBe("-1.5k");
    expect(formatCompactNumber(null)).toBe("");
    expect(formatCompactNumber(undefined)).toBe("");
    expect(formatCompactNumber(Number.NaN)).toBe("");
  });

  test("scales past trillions and falls back safely beyond named tiers", () => {
    expect(formatCompactNumber(1_000_000_000_000_000)).toBe("1Qa");
    expect(formatCompactNumber(1e40)).toMatch(/^1e\+40$/);
  });

  test("promotes values that round into the next tier", () => {
    expect(formatCompactNumber(999_999, 1)).toBe("1M");
  });
});

test.describe("formatDate / formatDateTime", () => {
  test("format an ISO value in en-GB", () => {
    expect(formatDate("2026-09-15T12:00:00Z")).toMatch(/^15 Sept? 2026$/);
    expect(formatDateTime("2026-09-15T12:00:00Z")).toMatch(/^15 Sept? 2026,? \d{2}:\d{2}$/);
  });

  test("a missing or unparseable value is an empty string, so callers can `||` a stand-in", () => {
    for (const value of [null, undefined, "", "not a date"]) {
      expect(formatDate(value)).toBe("");
      expect(formatDateTime(value)).toBe("");
    }
    expect(formatDateTime(null) || "Not closed").toBe("Not closed");
  });
});

test.describe("humanize / optionsFrom / ALL_FILTER_VALUE", () => {
  test("humanize capitalises and swaps underscores", () => {
    expect(humanize("pending_approval")).toBe("Pending approval");
    expect(humanize("")).toBe("");
  });

  test("optionsFrom leads with the All option and de-duplicates the rest", () => {
    expect(optionsFrom(["b_two", "a", "a", ""], "All things")).toEqual([
      { label: "All things", value: ALL_FILTER_VALUE },
      { label: "A", value: "a" },
      { label: "B two", value: "b_two" },
    ]);
  });

  test("the scope sentinel is the same value as the filter sentinel", () => {
    expect(SCOPE_ALL_VALUE).toBe(ALL_FILTER_VALUE);
  });
});

test.describe("parseMoney", () => {
  test("converts a typed amount to minor units using the currency exponent", () => {
    expect(parseMoney("100", "GHS")).toBe(10000);
    expect(parseMoney(" 12.5 ", "GHS")).toBe(1250);
    expect(parseMoney("0.29", "GHS")).toBe(29);
    expect(parseMoney("50.", "GHS")).toBe(5000);
    expect(parseMoney("1500", "XOF")).toBe(1500);
  });

  test("rejects anything that isn't a positive amount with at most the currency's decimals", () => {
    for (const value of ["", "0", "0.00", "-5", "1.234", "abc", "1,000", "1e3"]) {
      expect(parseMoney(value, "GHS")).toBeNull();
    }
    expect(parseMoney("12.5", "XOF")).toBeNull();
  });

  test("an unknown currency parses nothing", () => {
    expect(parseMoney("10", null)).toBeNull();
  });
});

test.describe("formatMoneyShort", () => {
  test("keeps small amounts whole and shortens thousands, millions and billions", () => {
    expect(formatMoneyShort(25050, "GHS")).toBe("₵250.50");
    expect(formatMoneyShort(100000, "GHS")).toBe("₵1k");
    expect(formatMoneyShort(124000, "GHS")).toBe("₵1.2k");
    expect(formatMoneyShort(140000000, "GHS")).toBe("₵1.4M");
    expect(formatMoneyShort(250000000000, "GHS")).toBe("₵2.5B");
    expect(formatMoneyShort(-124000, "GHS")).toBe("-₵1.2k");
  });
});
