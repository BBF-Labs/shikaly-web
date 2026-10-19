import { expect, test } from "@playwright/test";

import {
  getExchangeRateSummary,
  getStatutoryTax,
  isNationalPhone,
  slugifyBusinessCode,
  storeSetupSchema,
  toNationalPhone,
} from "@/lib";

const GHANAPOST = "^[A-Z]{2}-[0-9]{3,4}-[0-9]{4}$";

const valid = {
  countryCode: "GH",
  currency: "GHS",
  businessCode: "MEDPLUS",
  category: "pharmacy",
  region: "Greater Accra",
  city: "Accra",
  digitalAddress: "GA-183-9021",
  phone: "024 123 4567",
  email: "ama@example.com",
  staffSize: "1-5",
  taxPricingMode: "exclusive" as const,
  paymentCollectionMode: "manual" as const,
  paymentProvider: "paystack",
};

test.describe("slugifyBusinessCode", () => {
  test("keeps the first two words, capitalised, without generic suffixes", () => {
    expect(slugifyBusinessCode("Med Plus Pharmacy")).toBe("MEDPLUS");
    expect(slugifyBusinessCode("Asante Ventures Ltd")).toBe("ASANTE");
    expect(slugifyBusinessCode("Kwame's Boutique")).toBe("KWAMESBOUTIQUE");
  });

  test("falls back to the words it had when every word is generic", () => {
    expect(slugifyBusinessCode("Enterprises Ltd")).toBe("ENTERPRISESLTD");
    expect(slugifyBusinessCode("")).toBe("");
  });
});

test("isNationalPhone checks the country's digit count, allowing a leading 0", () => {
  expect(isNationalPhone("024 123 4567", "GH")).toBe(true);
  expect(isNationalPhone("24 123 4567", "GH")).toBe(true);
  expect(isNationalPhone("24 123 456", "GH")).toBe(false);
  expect(isNationalPhone("803 123 4567", "NG")).toBe(true);
  // No rule for the country: 7-15 digits.
  expect(isNationalPhone("5551234", "US")).toBe(true);
  expect(isNationalPhone("12345", "US")).toBe(false);
});

test("toNationalPhone strips country dial codes or leading plus", () => {
  expect(toNationalPhone("+233241234567", "+233")).toBe("241234567");
  expect(toNationalPhone("233241234567", "+233")).toBe("241234567");
  expect(toNationalPhone("024 123 4567", "+233")).toBe("024 123 4567");
  expect(toNationalPhone("+2348031234567", "+234")).toBe("8031234567");
  expect(toNationalPhone(null)).toBe("");
  expect(toNationalPhone("")).toBe("");
});

test.describe("storeSetupSchema", () => {
  const schema = storeSetupSchema({ countryCode: "GH", digitalAddressPattern: GHANAPOST });

  test("accepts a complete setup and upper-cases the code and address", () => {
    const parsed = schema.safeParse({ ...valid, businessCode: "medplus", digitalAddress: "ga-183-9021" });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.businessCode).toBe("MEDPLUS");
    expect(parsed.data?.digitalAddress).toBe("GA-183-9021");
  });

  test("requires digital address, city, shop phone, and email", () => {
    expect(schema.safeParse({ ...valid, digitalAddress: "" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, city: "" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, phone: "" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, email: "" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, email: "invalid-email" }).success).toBe(false);
  });

  test("trims whitespace on city", () => {
    const parsed = schema.safeParse({ ...valid, city: "  Accra  " });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.city).toBe("Accra");
  });

  test("rejects a malformed business code, address or phone", () => {
    expect(schema.safeParse({ ...valid, businessCode: "AB" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, businessCode: "-MED" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, digitalAddress: "GA1839021" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, phone: "024 123" }).success).toBe(false);
  });

  test("needs a category, a currency and a region", () => {
    expect(schema.safeParse({ ...valid, category: "" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, currency: "" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, region: "" }).success).toBe(false);
  });

  test("validates staff size, tax pricing mode, and payment collection mode", () => {
    expect(schema.safeParse({ ...valid, staffSize: "6-20" }).success).toBe(true);
    expect(schema.safeParse({ ...valid, taxPricingMode: "inclusive" }).success).toBe(true);
    expect(schema.safeParse({ ...valid, paymentCollectionMode: "integrated", paymentProvider: "hubtel" }).success).toBe(true);
  });

  test("accepts foreign currency like USD", () => {
    const parsed = schema.safeParse({ ...valid, currency: "USD" });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.currency).toBe("USD");
  });

  test("accepts standard street addresses for non-Ghana businesses without uppercase conversion", () => {
    const ngSchema = storeSetupSchema({ countryCode: "NG", digitalAddressPattern: null });
    const parsed = ngSchema.safeParse({
      ...valid,
      countryCode: "NG",
      currency: "NGN",
      phone: "08031234567",
      region: "Lagos",
      city: "Ikeja",
      digitalAddress: "14 Marina Road, Victoria Island",
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.digitalAddress).toBe("14 Marina Road, Victoria Island");
  });
});

test.describe("getExchangeRateSummary", () => {
  test("returns domestic summary with benchmark when trading in country native currency", () => {
    const summary = getExchangeRateSummary("GHS", "GHS", "Greater Accra", "Ghana");
    expect(summary.isDomestic).toBe(true);
    expect(summary.rateBadge).toContain("USD ≈ GH₵15.85 GHS");
    expect(summary.title).toBe("Domestic currency · Greater Accra");
    expect(summary.description).toContain("No foreign exchange conversion fees");
  });

  test("returns FX rate and settlement guidance when trading in foreign currency", () => {
    const summary = getExchangeRateSummary("USD", "GHS", "Greater Accra", "Ghana");
    expect(summary.isDomestic).toBe(false);
    expect(summary.rateBadge).toBe("1 USD ≈ GH₵15.85 GHS");
    expect(summary.title).toBe("Exchange rate · Greater Accra (Ghana)");
    expect(summary.description).toContain("settle in GHS at benchmark rates");
  });

  test("computes cross currency rate for other supported countries (e.g. Nigeria)", () => {
    const summary = getExchangeRateSummary("USD", "NGN", "Lagos", "Nigeria");
    expect(summary.isDomestic).toBe(false);
    expect(summary.rateBadge).toBe("1 USD ≈ ₦1,620 NGN");
    expect(summary.title).toBe("Exchange rate · Lagos (Nigeria)");
  });
});

test.describe("getStatutoryTax", () => {
  test("returns full GRA statutory taxes for GHS", () => {
    expect(getStatutoryTax("GHS")).toBe("VAT 15% · NHIL 2.5% · GETFund 2.5%");
  });

  test("returns FIRS VAT for NGN", () => {
    expect(getStatutoryTax("NGN")).toBe("VAT 7.5%");
  });

  test("returns KRA VAT for KES", () => {
    expect(getStatutoryTax("KES")).toBe("VAT 16%");
  });

  test("returns zero-rated/exempt for USD", () => {
    expect(getStatutoryTax("USD")).toBe("Zero-rated / Exempt (0%)");
  });

  test("returns European/UK VAT for EUR and GBP", () => {
    expect(getStatutoryTax("EUR")).toBe("Standard VAT 20%");
    expect(getStatutoryTax("GBP")).toBe("Standard VAT 20%");
  });

  test("returns fallback tax when currency is unrecognized", () => {
    expect(getStatutoryTax("XYZ", "Custom 5%")).toBe("Custom 5%");
    expect(getStatutoryTax("XYZ")).toBe("Standard 0% / Tax exempt");
  });
});

