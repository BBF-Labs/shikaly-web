import { expect, test } from "@playwright/test";

import { describeCartStatus, quantitiesOfShopLines, shopLinesFromSession } from "@/lib/shop-cart-sync";
import type { ICustomerCartLine, IShopCartLine, IShopProduct, IShopVariant } from "@/interface";

const variant = (id: string, label = "", price = 1000): IShopVariant => ({ id, label, option_values: {}, sku: null, price_minor: price, in_stock: true, image_url: null, media: [] });
const product = (id: string, name = id, variants: IShopVariant[] = [variant(`${id}-v`)]): IShopProduct => ({
  id, name, unit: "each", category: "General", options: [], price_minor: 1000, currency: "GHS", in_stock: true, image_url: null, media: [], variants,
});
const sessionLine = (variantId: string, quantity: number, price = 1000, productId = variantId): ICustomerCartLine => ({
  product_id: productId, variant_id: variantId, name: variantId, display_name: variantId, image_url: null, quantity, unit_price_minor: price, total_minor: price * quantity, requires_pharmacist: false,
});

test("quantities add up per variant, so two sizes of one product stay separate", () => {
  const tee = product("tee", "Tee", [variant("tee-m", "M"), variant("tee-l", "L")]);
  const lines: IShopCartLine[] = [
    { product: tee, variant: tee.variants[0], quantity: 2 },
    { product: tee, variant: tee.variants[1], quantity: 1 },
  ];
  expect(quantitiesOfShopLines(lines)).toEqual({ "tee-m": 2, "tee-l": 1 });
});

test("the server's cart keeps the shopper's product details and takes the server's price and quantity", () => {
  const paracetamol = product("a", "Paracetamol", [variant("a-v")]);
  const known: IShopCartLine[] = [{ product: paracetamol, variant: paracetamol.variants[0], quantity: 1 }];
  const lines = shopLinesFromSession({ currency: "GHS", lines: [sessionLine("a-v", 3, 1200, "a"), sessionLine("b-v", 1, 1000, "b")] }, known);

  expect(lines.map((line) => [line.variant.id, line.quantity])).toEqual([["a-v", 3], ["b-v", 1]]);
  expect(lines[0].product).toMatchObject({ name: "Paracetamol", category: "General" });
  expect(lines[0].variant.price_minor).toBe(1200);
  expect(lines[1].product).toMatchObject({ id: "b", name: "b-v", currency: "GHS" });
  expect(lines[1].variant).toMatchObject({ id: "b-v", price_minor: 1000 });
});

test("each stage of the cart has plain words for the shopper", () => {
  expect(describeCartStatus("draft", false, false)).toBeNull();
  expect(describeCartStatus("waiting", false, false)).toContain("cashier will serve you shortly");
  expect(describeCartStatus("waiting", true, false)).toContain("pharmacist");
  expect(describeCartStatus("serving", true, false)).toContain("pharmacist's approval");
  expect(describeCartStatus("serving", true, true)).toContain("serving you now");
  expect(describeCartStatus("paying", false, false)).toContain("locked");
});
