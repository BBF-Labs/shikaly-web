import { expect, test } from "@playwright/test";

import { describeCartStatus, quantitiesOfShopLines, shopLinesFromSession } from "@/lib/shop-cart-sync";
import type { ICustomerCartLine, IShopCartLine, IShopProduct } from "@/interface";

const product = (id: string, name = id): IShopProduct => ({ id, name, unit: "each", category: "General", price_minor: 1000, currency: "GHS", in_stock: true });
const sessionLine = (id: string, quantity: number, price = 1000): ICustomerCartLine => ({ product_id: id, name: id, quantity, unit_price_minor: price, total_minor: price * quantity, requires_pharmacist: false });

test("quantities add up per product", () => {
  const lines: IShopCartLine[] = [{ product: product("a"), quantity: 2 }, { product: product("b"), quantity: 1 }];
  expect(quantitiesOfShopLines(lines)).toEqual({ a: 2, b: 1 });
});

test("the server's cart keeps the shopper's product details and takes the server's price and quantity", () => {
  const known: IShopCartLine[] = [{ product: product("a", "Paracetamol"), quantity: 1 }];
  const lines = shopLinesFromSession({ currency: "GHS", lines: [sessionLine("a", 3, 1200), sessionLine("b", 1)] }, known);

  expect(lines.map((line) => [line.product.id, line.quantity])).toEqual([["a", 3], ["b", 1]]);
  expect(lines[0].product).toMatchObject({ name: "Paracetamol", category: "General", price_minor: 1200 });
  expect(lines[1].product).toMatchObject({ name: "b", price_minor: 1000, currency: "GHS" });
});

test("each stage of the cart has plain words for the shopper", () => {
  expect(describeCartStatus("draft", false, false)).toBeNull();
  expect(describeCartStatus("waiting", false, false)).toContain("cashier will serve you shortly");
  expect(describeCartStatus("waiting", true, false)).toContain("pharmacist");
  expect(describeCartStatus("serving", true, false)).toContain("pharmacist's approval");
  expect(describeCartStatus("serving", true, true)).toContain("serving you now");
  expect(describeCartStatus("paying", false, false)).toContain("locked");
});
