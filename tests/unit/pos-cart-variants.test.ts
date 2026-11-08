import { expect, test } from "@playwright/test";

import {
  buildOfflineSale,
  cartReducer,
  computeCartTotals,
  EMPTY_CART,
  fromHeldCart,
  searchCatalogue,
  toHoldRequest,
  toLinePayloads,
} from "@/lib/pos-cart";
import { toCheckoutPayload } from "@/lib/pos-checkout-payload";
import { findSellableByCode, flattenSellables, hasChoices, hasPriceRange, toPosProduct } from "@/lib/pos-catalogue";
import { defaultSelection, findVariantBySelection, optionValueState } from "@/lib/variant-options";
import type { IPosCheckoutRequest, IPosProduct, IPosSellable, IProductWithVariants, IVariant } from "@/interface";

const sellable = (variantId: string, label: string, price: number, stock = 5, extra: Partial<IPosSellable> = {}): IPosSellable => ({
  variant_id: variantId,
  product_id: "xr",
  name: "iPhone XR",
  label,
  display_name: label ? `iPhone XR, ${label}` : "iPhone XR",
  sku: `SKU-${variantId}`,
  barcode: `BAR-${variantId}`,
  category: "Phones",
  unit: "each",
  price_minor: price,
  stock_qty: stock,
  image_url: null,
  option_values: label ? Object.fromEntries(label.split(" / ").map((value, index) => [index === 0 ? "Colour" : "Storage", value])) : {},
  is_regulated: false,
  is_taxable: false,
  batch: null,
  ...extra,
});

const red128 = sellable("v-red-128", "Red / 128GB", 450_000);
const red256 = sellable("v-red-256", "Red / 256GB", 520_000);
const blue128 = sellable("v-blue-128", "Blue / 128GB", 450_000, 0);

const xr: IPosProduct = {
  id: "xr",
  name: "iPhone XR",
  category: "Phones",
  unit: "each",
  image_url: null,
  options: [
    { name: "Colour", values: ["Red", "Blue"] },
    { name: "Storage", values: ["128GB", "256GB"] },
  ],
  variants: [red128, red256, blue128],
  price_min_minor: 450_000,
  price_max_minor: 520_000,
  stock_qty: 10,
};

test.describe("cart lines are keyed by variant", () => {
  test("two variants of one product are two lines; the same variant merges", () => {
    let state = cartReducer(EMPTY_CART, { type: "add", item: red128, lineId: "l1" });
    state = cartReducer(state, { type: "add", item: red256, lineId: "l2" });
    state = cartReducer(state, { type: "add", item: red128, lineId: "l3" });

    expect(state.lines.map((line) => [line.item.variant_id, line.quantity])).toEqual([
      ["v-red-128", 2],
      ["v-red-256", 1],
    ]);
    expect(state.lines[0].lineId).toBe("l1");
  });

  test("an approved override line never merges into a plain line", () => {
    const stamp = { ticket: "t", approvedBy: "M", approvedById: "m", approverRole: "manager", reason: null };
    let state = cartReducer(EMPTY_CART, { type: "add", item: red128, lineId: "l1" });
    state = cartReducer(state, { type: "add", item: red128, lineId: "l2", override: stamp });
    expect(state.lines).toHaveLength(2);
  });

  test("totals price each variant by its own price", () => {
    let state = cartReducer(EMPTY_CART, { type: "add", item: red128, lineId: "l1" });
    state = cartReducer(state, { type: "add", item: red256, lineId: "l2" });
    expect(computeCartTotals(state).totalMinor).toBe(970_000);
  });

  test("checkout lines and items carry variant_id and the display name, never a product id", () => {
    const state = cartReducer(EMPTY_CART, { type: "add", item: red128, lineId: "l1" });
    const lines = toLinePayloads(state);
    expect(lines[0]).toMatchObject({ variant_id: "v-red-128", display_name: "iPhone XR, Red / 128GB", quantity: 1, unit_price_minor: 450_000 });
    expect(lines[0]).not.toHaveProperty("product_id");

    const body = { shift_id: null, lines, payments: [{ method: "cash", amount_minor: 450_000 }] } as unknown as IPosCheckoutRequest;
    const payload = toCheckoutPayload(body, "op-1");
    expect(payload.items?.[0]).toMatchObject({ variant_id: "v-red-128", quantity: 1 });
    expect(payload.items?.[0]).not.toHaveProperty("product_id");
  });

  test("a held cart keeps each variant's line", () => {
    let state = cartReducer(EMPTY_CART, { type: "add", item: red128, lineId: "l1" });
    state = cartReducer(state, { type: "add", item: red256, lineId: "l2" });
    const hold = toHoldRequest(state, "Counter 2", computeCartTotals(state));
    expect(hold.lines.map((line) => line.variant_id)).toEqual(["v-red-128", "v-red-256"]);
  });

  test("resuming a held cart finds today's variant, else rebuilds it from the held line", () => {
    const next = fromHeldCart(
      {
        cart_discount: null,
        lines: [
          { product_id: "xr", variant_id: "v-red-256", display_name: "iPhone XR, Red / 256GB", quantity: 2, unit_price_minor: 1 },
          { product_id: "old", variant_id: "gone", display_name: "Old case, Black", quantity: 1, unit_price_minor: 900, discount_minor: 100 },
        ],
      },
      flattenSellables([xr]),
      () => "fresh",
    );
    expect(next.lines[0].item).toMatchObject({ variant_id: "v-red-256", price_minor: 520_000, label: "Red / 256GB" });
    expect(next.lines[0].quantity).toBe(2);
    expect(next.lines[1].item).toMatchObject({ variant_id: "gone", display_name: "Old case, Black", price_minor: 900 });
    expect(next.lines[1].discount).toEqual({ type: "amount", value: 100 });
  });

  test("the offline receipt shows the display name and variant id per line", () => {
    const state = cartReducer(EMPTY_CART, { type: "add", item: red128, lineId: "l1" });
    const sale = buildOfflineSale({
      request: { shift_id: null, payments: [{ method: "cash", amount_minor: 450_000 }] } as IPosCheckoutRequest,
      state,
      totals: computeCartTotals(state),
      idempotencyKey: "abcdef-123",
      meta: { business_name: "B", branch_name: "Br", cashier_name: "C" },
      recordedAt: "2026-01-01T00:00:00Z",
    });
    expect(sale.lines[0]).toMatchObject({ variant_id: "v-red-128", product_id: "xr", display_name: "iPhone XR, Red / 128GB" });
  });
});

test.describe("the till catalogue", () => {
  test("a product with several variants needs the picker and shows a price range", () => {
    expect(hasChoices(xr)).toBe(true);
    expect(hasPriceRange(xr)).toBe(true);
    const single: IPosProduct = { ...xr, variants: [red128], price_max_minor: 450_000 };
    expect(hasChoices(single)).toBe(false);
    expect(hasPriceRange(single)).toBe(false);
  });

  test("search matches product words and option words, or an exact SKU or barcode of any variant", () => {
    const socks: IPosProduct = { ...xr, id: "socks", name: "Socks", variants: [sellable("s1", "", 1000, 3, { product_id: "socks", name: "Socks", display_name: "Socks" })] };
    const all = [xr, socks];
    expect(searchCatalogue(all, "iphone red", null).map((product) => product.id)).toEqual(["xr"]);
    expect(searchCatalogue(all, "256gb", null).map((product) => product.id)).toEqual(["xr"]);
    expect(searchCatalogue(all, "BAR-v-red-256", null).map((product) => product.id)).toEqual(["xr"]);
    expect(searchCatalogue(all, "sku-s1", null).map((product) => product.id)).toEqual(["socks"]);
    expect(searchCatalogue(all, "", "Phones").map((product) => product.id)).toEqual(["xr", "socks"]);
  });

  test("a scan resolves to the exact variant, with no picker", () => {
    expect(findSellableByCode([xr], "BAR-v-red-256")?.variant_id).toBe("v-red-256");
    expect(findSellableByCode([xr], "sku-v-blue-128")?.variant_id).toBe("v-blue-128");
    expect(findSellableByCode([xr], "nope")).toBeNull();
  });

  test("the API's product becomes grouped variants with display names, stock and a price range", () => {
    const variant = (id: string, label: string, price: number, stock: number): IVariant => ({
      id, product_id: "xr", sku: id, barcode: `B-${id}`, option_values: { Colour: label }, label, display_name: `iPhone XR, ${label}`,
      price_minor: price, currency: "GHS", cost_price_minor: 0, low_stock_threshold: null, is_default: false, position: 0, stock_qty: stock,
      is_out_of_stock: stock <= 0, image_url: null, thumbnail_url: null,
    });
    const raw = {
      id: "xr", name: "iPhone XR", category_name: "Phones", unit: "each", image_url: "https://cdn.shikaly.app/xr.jpg", is_regulated: false, price_minor: 450_000,
      options: [{ name: "Colour", values: ["Red", "Blue"] }], variants: [variant("a", "Red", 450_000, 2), variant("b", "Blue", 520_000, 0)],
    } as unknown as IProductWithVariants;
    const product = toPosProduct(raw);
    expect(product).toMatchObject({ id: "xr", price_min_minor: 450_000, price_max_minor: 520_000, stock_qty: 2, image_url: "https://cdn.shikaly.app/xr.jpg" });
    expect(product.variants[0]).toMatchObject({ variant_id: "a", product_id: "xr", display_name: "iPhone XR, Red", stock_qty: 2, image_url: "https://cdn.shikaly.app/xr.jpg" });
  });
});

test.describe("option chips", () => {
  const isAvailable = (item: IPosSellable) => item.stock_qty > 0;

  test("the picker starts on the first variant in stock", () => {
    expect(defaultSelection([blue128, red256], isAvailable)).toEqual({ Colour: "Red", Storage: "256GB" });
  });

  test("a value is sold out when every variant that has it is out of stock, and missing when none has it", () => {
    const selection = { Colour: "Red", Storage: "128GB" };
    expect(optionValueState(xr.variants, selection, "Colour", "Blue", isAvailable)).toEqual({ exists: true, available: false });
    expect(optionValueState(xr.variants, selection, "Colour", "Red", isAvailable)).toEqual({ exists: true, available: true });
    expect(optionValueState(xr.variants, { Colour: "Blue" }, "Storage", "256GB", isAvailable)).toEqual({ exists: false, available: false });
  });

  test("the chosen variant is the one whose options all match", () => {
    expect(findVariantBySelection(xr.options, xr.variants, { Colour: "Red", Storage: "256GB" })?.variant_id).toBe("v-red-256");
    expect(findVariantBySelection(xr.options, xr.variants, { Colour: "Red" })).toBeNull();
  });
});
