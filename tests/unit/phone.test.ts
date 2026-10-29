import { expect, test } from "@playwright/test";

import { formatAsYouType, formatNational, isValidPhone, normalizeIdentifier, phoneValueFromInput, toE164 } from "@/lib/phone";

test("toE164 reads local and international numbers against the default region", () => {
  expect(toE164("024 412 3456")).toBe("+233244123456");
  expect(toE164("244123456")).toBe("+233244123456");
  expect(toE164("+233 24 412 3456")).toBe("+233244123456");
  expect(toE164("+234 803 123 4567")).toBe("+2348031234567");
  expect(toE164("0803 123 4567", "NG")).toBe("+2348031234567");
  expect(toE164("024 412")).toBeNull();
  expect(toE164("")).toBeNull();
});

test("formatNational shows home numbers nationally and foreign ones internationally", () => {
  expect(formatNational("+233244123456")).toBe("024 412 3456");
  expect(formatNational("+2348031234567")).toBe("+234 803 123 4567");
  expect(formatNational("12")).toBe("12");
  expect(formatNational(null)).toBe("");
});

test("isValidPhone and the input value", () => {
  expect(isValidPhone("0244123456")).toBe(true);
  expect(isValidPhone("02441")).toBe(false);
  expect(phoneValueFromInput("024 412 3456")).toBe("+233244123456");
  expect(phoneValueFromInput("024 41")).toBe("024 41");
  expect(formatAsYouType("0244123456")).toBe("024 412 3456");
});

test("normalizeIdentifier leaves emails alone and makes phones E.164", () => {
  expect(normalizeIdentifier(" kofi@shop.com ")).toBe("kofi@shop.com");
  expect(normalizeIdentifier("024 412 3456")).toBe("+233244123456");
  expect(normalizeIdentifier("kofi")).toBe("kofi");
});
