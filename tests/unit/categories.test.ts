import { expect, test } from "@playwright/test";
import {
  displayName,
  getCategoryKey,
  getSuggestedCategories,
  mergeAndDeduplicateCategories,
  nameKey,
  normalizeCategoryName,
} from "@/lib";

test("normalizeCategoryName capitalizes words and preserves common acronyms", () => {
  expect(normalizeCategoryName("pain relief")).toBe("Pain Relief");
  expect(normalizeCategoryName("  PAIN   RELIEF  ")).toBe("Pain Relief");
  expect(normalizeCategoryName("over-the-counter (otc)")).toBe("Over-the-Counter (OTC)");
  expect(normalizeCategoryName("first aid & wound care")).toBe("First Aid & Wound Care");
  expect(normalizeCategoryName("vitamins and supplements")).toBe("Vitamins and Supplements");
  expect(normalizeCategoryName("BEVERAGES")).toBe("Beverages");
  expect(normalizeCategoryName("")).toBe("");
  expect(normalizeCategoryName("   ")).toBe("");
});

test("getCategoryKey returns a canonical alphanumerical lowercase string for deduplication", () => {
  expect(getCategoryKey("Pain Relief")).toBe("painrelief");
  expect(getCategoryKey("pain-relief")).toBe("painrelief");
  expect(getCategoryKey("  PAIN   RELIEF  ")).toBe("painrelief");
  expect(getCategoryKey("Over-the-Counter (OTC)")).toBe("overthecounterotc");
});

test("getSuggestedCategories returns tailored lists based on business type", () => {
  const pharmacyCats = getSuggestedCategories("pharmacy");
  expect(pharmacyCats).toContain("Prescription Medicines");
  expect(pharmacyCats).toContain("Over-the-Counter (OTC)");

  const supermarketCats = getSuggestedCategories("supermarket");
  expect(supermarketCats).toContain("Fresh Produce");
  expect(supermarketCats).toContain("Dairy, Cheese & Eggs");

  const restaurantCats = getSuggestedCategories("restaurant");
  expect(restaurantCats).toContain("Starters & Appetizers");
  expect(restaurantCats).toContain("Main Courses");
});

test("mergeAndDeduplicateCategories prevents duplicate categories and normalizes custom entries", () => {
  const result = mergeAndDeduplicateCategories({
    businessType: "pharmacy",
    existingCategories: [
      { id: "cat-1", name: "pain relief" },
      { id: "cat-2", name: "Custom Herbal Extracts" },
    ],
    query: "pain relief",
  });

  expect(result.exactMatch).not.toBeNull();
  expect(result.exactMatch?.id).toBe("cat-1");
  expect(result.exactMatch?.name).toBe("Pain Relief");
  expect(result.normalizedCustom).toBeNull();

  const customResult = mergeAndDeduplicateCategories({
    businessType: "pharmacy",
    existingCategories: [{ id: "cat-1", name: "Pain Relief" }],
    query: "   natural supplements & oils  ",
  });

  expect(customResult.exactMatch).toBeNull();
  expect(customResult.normalizedCustom).toBe("Natural Supplements & Oils");
});

test("nameKey matches the backend name normalizer", () => {
  expect(nameKey(" coca-cola ")).toBe("coca cola");
  expect(nameKey("Coca  Cola")).toBe("coca cola");
  expect(nameKey("ＣＯＣＡ－ＣＯＬＡ")).toBe("coca cola");
  expect(nameKey("Kofi’s Shop")).toBe("kofis shop");
  expect(displayName("  Accra   Wholesale ")).toBe("Accra Wholesale");
});
