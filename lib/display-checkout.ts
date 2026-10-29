import type { IDisplayCheckoutCart, IDisplayLine, IPosCartState, IShopProduct } from "@/interface";

import { lineDiscount, lineTotal } from "./pos-cart";

/** A short, stable fingerprint of the till's cart. `attempt` moves on when the cashier stops a customer payment, so the next tap starts a new order. */
export function displayCartRevision(state: IPosCartState, cartDiscountMinor: number, attempt: number): string {
  const source = `${attempt}#${cartDiscountMinor}#${state.lines.map((line) => `${line.item.variant_id}:${line.quantity}:${line.item.price_minor}:${lineDiscount(line)}`).join("|")}`;
  let hash = 5381;
  for (let index = 0; index < source.length; index += 1) hash = ((hash * 33) ^ source.charCodeAt(index)) >>> 0;
  return `${attempt.toString(36)}-${state.lines.length.toString(36)}-${hash.toString(36)}`;
}

/** The cart as the server needs it to start the customer's payment from the screen. */
export function toDisplayCheckoutCart(state: IPosCartState, cartDiscountMinor: number): IDisplayCheckoutCart {
  return {
    items: state.lines.map((line) => ({ variant_id: line.item.variant_id, quantity: line.quantity, unit_price_minor: line.item.price_minor, discount_minor: lineDiscount(line) })),
    discount_minor: cartDiscountMinor,
    discount_approved_by: state.discountApproval?.approvedById ?? null,
  };
}

/** What the customer screen shows per line: the name, a thumbnail and any saving. */
export function toDisplayLines(state: IPosCartState): IDisplayLine[] {
  return state.lines.map((line) => {
    const discount = lineDiscount(line);
    return {
      name: line.item.display_name,
      quantity: line.quantity,
      total_minor: lineTotal(line),
      image_url: line.item.image_url ?? null,
      ...(discount > 0 ? { discount_minor: discount } : {}),
    };
  });
}

const MAX_PROMO_SLIDES = 8;

/** The products worth showing off while the customer screen waits: in stock and with a photo. */
export function promoProducts(products: IShopProduct[]): IShopProduct[] {
  return products.filter((product) => product.in_stock && product.media.length > 0).slice(0, MAX_PROMO_SLIDES);
}
