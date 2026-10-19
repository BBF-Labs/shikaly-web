import { expect, test } from "@playwright/test";

import { formatCedi, formatCompactNumber, formatDate, formatDateTime, formatGHS, formatVariance, humanize, optionsFrom, parseCediAmount, parseVariance, ALL_FILTER_VALUE } from "@/lib/utils";

const SCOPE_ALL_VALUE = ALL_FILTER_VALUE;

test.describe("formatGHS", () => {
  test("states minor units as whole cedis with two decimals", () => {
    expect(formatGHS(9175000)).toBe("GHS 91,750.00");
    expect(formatGHS(5)).toBe("GHS 0.05");
  });

  test("handles NaN, undefined, and null safely without returning GHS NaN", () => {
    expect(formatGHS(NaN)).toBe("GHS 0.00");
    expect(formatGHS(undefined as unknown as number)).toBe("GHS 0.00");
    expect(formatGHS(null as unknown as number)).toBe("GHS 0.00");
  });
});

test.describe("formatCedi", () => {
  test("uses the Ghana cedi symbol for compact financial summaries", () => {
    expect(formatCedi(9175000)).toBe("₵91,750.00");
    expect(formatCedi(5)).toBe("₵0.05");
  });

  test("handles NaN, undefined, and null safely", () => {
    expect(formatCedi(NaN)).toBe("₵0.00");
    expect(formatCedi(undefined as unknown as number)).toBe("₵0.00");
    expect(formatCedi(null as unknown as number)).toBe("₵0.00");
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

test.describe("parseCediAmount", () => {
  test("converts a typed cedi amount to pesewas", () => {
    expect(parseCediAmount("100")).toBe(10000);
    expect(parseCediAmount(" 12.5 ")).toBe(1250);
    expect(parseCediAmount("0.29")).toBe(29);
    expect(parseCediAmount("50.")).toBe(5000);
  });

  test("rejects anything that isn't a positive amount with at most 2 decimals", () => {
    for (const value of ["", "0", "0.00", "-5", "1.234", "abc", "1,000", "1e3"]) {
      expect(parseCediAmount(value)).toBeNull();
    }
  });
});

test.describe("formatVariance and parseVariance", () => {
  test("formatVariance formats negative variance with minus before currency without double signs", () => {
    expect(formatVariance(-40000)).toBe("-GHS 400.00");
    expect(formatVariance(-100)).toBe("-GHS 1.00");
    expect(formatVariance(-50)).toBe("-GHS 0.50");
  });

  test("formatVariance formats positive variance with plus sign and exact zero without signs", () => {
    expect(formatVariance(5000)).toBe("+GHS 50.00");
    expect(formatVariance(0)).toBe("GHS 0.00");
    expect(formatVariance(null)).toBeNull();
    expect(formatVariance(undefined)).toBeNull();
  });

  test("parseVariance parses negative variances and prevents +GHS -400.00 anomaly", () => {
    const fromNegativeMinor = parseVariance("-GHS 400.00");
    expect(fromNegativeMinor).toEqual({
      text: "-GHS 400.00",
      isNegative: true,
      isZero: false,
      isPositive: false,
    });

    const fromAnomaly = parseVariance("+GHS -400.00");
    expect(fromAnomaly).toEqual({
      text: "-GHS 400.00",
      isNegative: true,
      isZero: false,
      isPositive: false,
    });

    const fromLegacy = parseVariance("GHS -400.00");
    expect(fromLegacy).toEqual({
      text: "-GHS 400.00",
      isNegative: true,
      isZero: false,
      isPositive: false,
    });
  });

  test("parseVariance parses exact and positive variances correctly", () => {
    expect(parseVariance("GHS 0.00")).toEqual({
      text: "Exact",
      isNegative: false,
      isZero: true,
      isPositive: false,
    });

    expect(parseVariance("+GHS 50.00")).toEqual({
      text: "+GHS 50.00",
      isNegative: false,
      isZero: false,
      isPositive: true,
    });

    expect(parseVariance(null)).toBeNull();
    expect(parseVariance("")).toBeNull();
  });
});
