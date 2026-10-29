import { expect, test } from "@playwright/test";

import { displayCartRevision, promoProducts, toDisplayCheckoutCart, toDisplayLines } from "@/lib/display-checkout";
import { cartReducer, EMPTY_CART } from "@/lib/pos-cart";
import type { IPosSellable, IShopProduct } from "@/interface";

const item = (variantId: string, price: number, image: string | null = null): IPosSellable => ({
  variant_id: variantId,
  product_id: "p",
  name: "Paracetamol",
  label: "",
  display_name: "Paracetamol",
  sku: variantId,
  barcode: null,
  category: null,
  unit: "pack",
  price_minor: price,
  stock_qty: 10,
  image_url: image,
  option_values: {},
  is_regulated: false,
  is_taxable: false,
  batch: null,
});

const cart = cartReducer(cartReducer(EMPTY_CART, { type: "add", item: item("v1", 1000, "https://cdn.example.com/p.webp"), lineId: "l1" }), { type: "increment", lineId: "l1" });

test.describe("customer screen checkout", () => {
  test("the revision follows the cart and moves on after a stopped payment", () => {
    const first = displayCartRevision(cart, 0, 0);
    expect(displayCartRevision(cart, 0, 0)).toBe(first);
    expect(displayCartRevision(cartReducer(cart, { type: "increment", lineId: "l1" }), 0, 0)).not.toBe(first);
    expect(displayCartRevision(cart, 100, 0)).not.toBe(first);
    expect(displayCartRevision(cart, 0, 1)).not.toBe(first);
    expect(first.length).toBeLessThanOrEqual(80);
  });

  test("the server gets the cart with discounts, the screen gets thumbnails and savings", () => {
    const discounted = cartReducer(cart, { type: "set_line_discount", lineId: "l1", discount: { type: "amount", value: 300 } });
    expect(toDisplayCheckoutCart(discounted, 50)).toEqual({ items: [{ variant_id: "v1", quantity: 2, unit_price_minor: 1000, discount_minor: 300 }], discount_minor: 50, discount_approved_by: null });
    expect(toDisplayLines(discounted)).toEqual([{ name: "Paracetamol", quantity: 2, total_minor: 1700, image_url: "https://cdn.example.com/p.webp", discount_minor: 300 }]);
    expect(toDisplayLines(cart)[0]).not.toHaveProperty("discount_minor");
  });

  test("the idle carousel only shows products in stock with a photo", () => {
    const product = (id: string, media: string[], inStock = true): IShopProduct => ({ id, name: id, unit: null, category: null, options: [], price_minor: 100, currency: "GHS", in_stock: inStock, image_url: null, media, variants: [] });
    expect(promoProducts([product("a", ["x"]), product("b", []), product("c", ["y"], false)]).map((p) => p.id)).toEqual(["a"]);
  });
});
