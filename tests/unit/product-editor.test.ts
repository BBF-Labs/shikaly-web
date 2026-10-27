import { expect, test } from "@playwright/test";
import {
  applyPriceToAll,
  buildCombinations,
  buildCreateProductRequest,
  cleanOptions,
  combinationLabel,
  countCombinations,
  decodeMediaLink,
  draftsFromCombinations,
  encodeMediaLink,
  mediaLinkOf,
  mediaLinkPayload,
  minorToAmountText,
  moveItem,
  parseAmountMinor,
  validateProductPhotos,
  variantsToUpdateRequest,
  type IProductDetailsDraft,
} from "@/lib";

const OPTIONS = [
  { name: "Colour", values: ["Red", "White", "Black"] },
  { name: "Storage", values: ["64GB", "128GB", "256GB"] },
];

const DETAILS: IProductDetailsDraft = {
  name: " iPhone XR ",
  categoryName: "",
  categoryId: undefined,
  unit: "each",
  description: "",
  tracksBatches: false,
  prescriptionClass: "none",
  isReturnable: true,
  returnWindowDays: "",
  lowStockThreshold: "3",
};

const CAPABILITIES = { variants: true, batchExpiry: false, prescriptionClasses: false, weightUnits: false };

test("builds every combination in option order and labels it", () => {
  const combos = buildCombinations(OPTIONS);
  expect(combos).toHaveLength(9);
  expect(countCombinations(OPTIONS)).toBe(9);
  expect(combinationLabel(combos[0], OPTIONS)).toBe("Red / 64GB");
  expect(combinationLabel(combos[8], OPTIONS)).toBe("Black / 256GB");
  expect(buildCombinations([])).toEqual([{}]);
});

test("cleanOptions trims, dedupes and rejects half-filled or repeated options", () => {
  expect(cleanOptions([{ name: " Colour ", values: ["Red", "red", " Blue "] }, { name: "", values: [] }])).toEqual({
    options: [{ name: "Colour", values: ["Red", "Blue"] }],
    error: null,
  });
  expect(cleanOptions([{ name: "Size", values: [] }]).error).toContain("name and at least one value");
  expect(cleanOptions([{ name: "Size", values: ["S"] }, { name: "size", values: ["M"] }]).error).toContain("twice");
  const four = ["a", "b", "c", "d"].map((name) => ({ name, values: ["x"] }));
  expect(cleanOptions(four).error).toContain("at most 3");
});

test("moveItem reorders without mutating and ignores out of range moves", () => {
  const items = ["a", "b", "c"];
  expect(moveItem(items, 0, 2)).toEqual(["b", "c", "a"]);
  expect(items).toEqual(["a", "b", "c"]);
  expect(moveItem(items, 0, 5)).toBe(items);
});

test("amounts round trip through integer minor units", () => {
  expect(parseAmountMinor("12.5", 2)).toBe(1250);
  expect(parseAmountMinor("0", 2)).toBe(0);
  expect(parseAmountMinor("", 2)).toBeNull();
  expect(parseAmountMinor("1.234", 2)).toBeNull();
  expect(parseAmountMinor("500", 0)).toBe(500);
  expect(minorToAmountText(1250, 2)).toBe("12.50");
  expect(minorToAmountText(5, 2)).toBe("0.05");
  expect(minorToAmountText(500, 0)).toBe("500");
  expect(minorToAmountText(null, 2)).toBe("");
});

test("photo validation checks type, size and the ten photo cap", () => {
  const ok = { name: "a.jpg", size: 1000, type: "image/jpeg" };
  const gif = { name: "b.gif", size: 1000, type: "image/gif" };
  const big = { name: "c.png", size: 6 * 1024 * 1024, type: "image/png" };
  const result = validateProductPhotos([ok, gif, big], 0);
  expect(result.accepted).toEqual([ok]);
  expect(result.rejected).toHaveLength(2);
  expect(validateProductPhotos([ok, { ...ok, name: "d.jpg" }], 9).accepted).toHaveLength(1);
});

test("a media link survives encoding and maps to the API fields", () => {
  const link = { kind: "option", name: "Colour: Dark", value: "Red/Pink" } as const;
  expect(decodeMediaLink(encodeMediaLink(link))).toEqual(link);
  expect(decodeMediaLink("all")).toEqual({ kind: "all" });
  expect(decodeMediaLink(encodeMediaLink({ kind: "variant", id: "v1" }))).toEqual({ kind: "variant", id: "v1" });
  expect(mediaLinkPayload(link)).toEqual({ variant_id: null, option_name: "Colour: Dark", option_value: "Red/Pink" });
  expect(mediaLinkOf({ variant_id: null, option_name: "", option_value: "" })).toEqual({ kind: "all" });
});

test("combination drafts keep entered values when options change and copy the first price", () => {
  const first = draftsFromCombinations([{ name: "Colour", values: ["Red"] }], []);
  first[0].price = "100";
  first[0].sku = "RED";
  const next = draftsFromCombinations([{ name: "Colour", values: ["Red", "Blue"] }], first);
  expect(next.map((draft) => [draft.label, draft.price, draft.sku])).toEqual([
    ["Red", "100", "RED"],
    ["Blue", "100", ""],
  ]);
});

test("create request carries options and per variant prices in minor units", () => {
  const drafts = draftsFromCombinations(OPTIONS, []).map((draft) => ({ ...draft, price: "10.50" }));
  const request = buildCreateProductRequest(DETAILS, OPTIONS, drafts, CAPABILITIES, 2);
  expect(request.name).toBe("iPhone XR");
  expect(request.options).toEqual(OPTIONS);
  expect(request.variants).toHaveLength(9);
  expect((request.variants as unknown as { price_minor: number }[])[0].price_minor).toBe(1050);
});

test("a plain product sends one price block instead of variants", () => {
  const [draft] = draftsFromCombinations([], []);
  const request = buildCreateProductRequest(DETAILS, [], [{ ...draft, price: "5", sku: "XR", autoBarcode: true }], CAPABILITIES, 2);
  expect(request.variants).toBeUndefined();
  expect(request.price_minor).toBe(500);
  expect(request.sku).toBe("XR");
  expect(request.auto_generate_barcode).toBe(true);
});

test("variant updates only include changed rows", () => {
  const base = draftsFromCombinations([{ name: "Colour", values: ["Red", "Blue"] }], []).map((draft, index) => ({
    ...draft,
    id: `v${index}`,
    key: `v${index}`,
  }));
  const changed = applyPriceToAll(base, "20");
  changed[1] = { ...changed[1], price: "" };
  const update = variantsToUpdateRequest(changed, base, 2);
  expect(update.variants).toHaveLength(1);
  expect(update.variants[0]).toMatchObject({ id: "v0", price_minor: 2000 });
});
