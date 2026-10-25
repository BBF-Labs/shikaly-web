import type { ICustomerCartLine, ICustomerCartSession, IShopCartLine, IShopProduct } from "@/interface";

export function quantitiesOfShopLines(lines: IShopCartLine[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const line of lines) totals[line.product.id] = (totals[line.product.id] ?? 0) + line.quantity;
  return totals;
}

function productOfLine(line: ICustomerCartLine, currency: string): IShopProduct {
  return { id: line.product_id, name: line.name, unit: null, category: null, price_minor: line.unit_price_minor, currency, in_stock: true };
}

/** The shop's cart lines for what the server holds, keeping the product details the shopper already tapped. */
export function shopLinesFromSession(session: Pick<ICustomerCartSession, "lines" | "currency">, known: IShopCartLine[]): IShopCartLine[] {
  const byId = new Map(known.map((line) => [line.product.id, line.product]));
  return session.lines.map((line) => ({
    product: { ...(byId.get(line.product_id) ?? productOfLine(line, session.currency)), price_minor: line.unit_price_minor },
    quantity: Number(line.quantity),
  }));
}

/** Tells the shopper, in plain words, where their cart stands. */
export function describeCartStatus(status: ICustomerCartSession["status"] | null, needsPharmacist: boolean, approved: boolean): string | null {
  switch (status) {
    case "waiting":
      return needsPharmacist && !approved ? "Sent. A pharmacist will check your medicines, then a cashier serves you." : "Sent. A cashier will serve you shortly. You can keep adding items.";
    case "serving":
      return needsPharmacist && !approved ? "A cashier is with you. Some items need a pharmacist's approval before you pay." : "A cashier is serving you now. You can still change your cart.";
    case "paying":
      return "Time to pay. Your cart is locked while payment is taken.";
    case "paid":
      return "Paid. Thank you. We are preparing your items. Collect them at the counter.";
    default:
      return null;
  }
}
