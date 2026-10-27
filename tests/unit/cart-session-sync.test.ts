import { expect, test } from "@playwright/test";

import {
  applySessionToCart,
  describeRemoteChanges,
  diffToOps,
  quantitiesOfCart,
  quantitiesOfSession,
  sameQuantities,
} from "@/lib/cart-session-sync";
import type { ICartSession, ICartSessionActivity, IPosCartLine, IPosSellable } from "@/interface";

const item = (id: string, name = id): IPosSellable => ({
  variant_id: id, product_id: `product-of-${id}`, name, label: "", display_name: name, sku: id, barcode: null, category: null, unit: null, price_minor: 1000, stock_qty: 10,
  image_url: null, option_values: {}, is_regulated: false, is_taxable: false, batch: null,
});
const cartLine = (id: string, quantity: number): IPosCartLine => ({ lineId: `line-${id}`, item: item(id), quantity, discount: null, override: null });
const sessionLine = (id: string, quantity: number): ICartSession["lines"][number] => ({
  product_id: `product-of-${id}`, variant_id: id, name: id, display_name: id, image_url: null, quantity, unit_price_minor: 1000, total_minor: 1000 * quantity, requires_pharmacist: false, added_by: "customer",
});

test("quantities add up per variant across lines", () => {
  expect(quantitiesOfCart([cartLine("a", 1), cartLine("a", 2), cartLine("b", 4)])).toEqual({ a: 3, b: 4 });
  expect(quantitiesOfSession({ lines: [sessionLine("a", 2), sessionLine("b", 1)] })).toEqual({ a: 2, b: 1 });
});

test("only real differences become edits", () => {
  expect(diffToOps({ a: 2, b: 1 }, { a: 2, b: 1 })).toEqual([]);
  expect(diffToOps({ a: 3, c: 1 }, { a: 2, b: 5 })).toEqual([
    { type: "set_qty", variant_id: "a", quantity: 3 },
    { type: "set_qty", variant_id: "c", quantity: 1 },
    { type: "remove", variant_id: "b" },
  ]);
  expect(sameQuantities({ a: 1.0000001 }, { a: 1 })).toBe(true);
  expect(sameQuantities({ a: 1 }, { a: 2 })).toBe(false);
});

test("the server's cart replaces the till's but keeps existing lines and their discounts", () => {
  const discounted: IPosCartLine = { ...cartLine("a", 1), discount: { type: "amount", value: 100 } };
  const next = applySessionToCart(
    { lines: [discounted, cartLine("gone", 1)], cartDiscount: null, discountApproval: null },
    { lines: [sessionLine("a", 3), sessionLine("new", 2)] },
    [item("new", "Fresh item")],
    () => "fresh-line",
  );

  expect(next.lines.map((line) => [line.item.variant_id, line.quantity])).toEqual([["a", 3], ["new", 2]]);
  expect(next.lines[0].lineId).toBe("line-a");
  expect(next.lines[0].discount).not.toBeNull();
  expect(next.lines[1]).toMatchObject({ lineId: "fresh-line", item: { name: "Fresh item" } });
});

test("a variant missing from the catalogue still shows by the server's name and price", () => {
  const next = applySessionToCart({ lines: [], cartDiscount: null, discountApproval: null }, { lines: [sessionLine("x", 1)] }, [], () => "l1");
  expect(next.lines[0].item).toMatchObject({ variant_id: "x", display_name: "x", price_minor: 1000 });
});

test("only the other side's changes are described", () => {
  const entry = (actor: string, actorId: string | null, changes: NonNullable<ICartSessionActivity["data"]>["changes"]): ICartSessionActivity => ({
    revision: 1, type: "ops", actor, actor_id: actorId, data: { changes }, at: null,
  });
  const notes = describeRemoteChanges(
    [
      entry("customer", null, [{ type: "added", name: "Vitamin C" }, { type: "changed", name: "Paracetamol", to: 3 }]),
      entry("staff", "me", [{ type: "added", name: "Mine" }]),
      entry("staff", "other", [{ type: "removed", name: "Gauze" }, { type: "approval_cleared" }]),
    ],
    (item) => item.actor_id === "me",
  );
  expect(notes).toEqual([
    "Customer added Vitamin C",
    "Customer changed Paracetamol to 3",
    "A colleague removed Gauze",
    "The pharmacist approval was cleared because the medicines changed",
  ]);
});
