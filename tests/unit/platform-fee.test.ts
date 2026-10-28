import { expect, test } from "@playwright/test";

import { canChooseFeeBearer, describeFeeBearerNote, describeFeeExample, formatFeePercent, parseFeePercentInput, platformFeeMinor } from "@/lib";

test("platformFeeMinor rounds basis points of the base", () => {
  expect(platformFeeMinor(10000, 500)).toBe(500);
  expect(platformFeeMinor(333, 500)).toBe(17);
  expect(platformFeeMinor(10000, 0)).toBe(0);
});

test("formatFeePercent trims trailing zeros", () => {
  expect(formatFeePercent(500)).toBe("5%");
  expect(formatFeePercent(250)).toBe("2.5%");
  expect(formatFeePercent(125)).toBe("1.25%");
});

test("fee example when the customer pays", () => {
  const example = describeFeeExample(true, 500, "GHS");
  expect(example.headline).toBe("A ₵100.00 sale costs the customer ₵105.00");
  expect(example.detail).toBe("You receive ₵100.00.");
});

test("fee example when the merchant bears the fee", () => {
  const example = describeFeeExample(false, 500, "GHS");
  expect(example.headline).toBe("The fee comes out of your payout");
  expect(example.detail).toBe("On a ₵100.00 sale you receive ₵95.00.");
});

test("parseFeePercentInput validates 0 to 30 and empty clears", () => {
  expect(parseFeePercentInput("")).toEqual({ ok: true, basisPoints: null });
  expect(parseFeePercentInput("0")).toEqual({ ok: true, basisPoints: 0 });
  expect(parseFeePercentInput("2.5%")).toEqual({ ok: true, basisPoints: 250 });
  expect(parseFeePercentInput("30")).toEqual({ ok: true, basisPoints: 3000 });
  expect(parseFeePercentInput("30.5").ok).toBe(false);
  expect(parseFeePercentInput("-1").ok).toBe(false);
  expect(parseFeePercentInput("abc").ok).toBe(false);
});

test("only owners and administrators choose who pays the fee", () => {
  expect(canChooseFeeBearer("owner")).toBe(true);
  expect(canChooseFeeBearer("business_administrator")).toBe(true);
  expect(canChooseFeeBearer("manager")).toBe(false);
  expect(canChooseFeeBearer(undefined)).toBe(false);
});

test("fee bearer note names the rate and who pays", () => {
  expect(describeFeeBearerNote(true, 500)).toContain("Customers pay the 5%");
  expect(describeFeeBearerNote(false, 500)).toContain("comes out of each");
});
