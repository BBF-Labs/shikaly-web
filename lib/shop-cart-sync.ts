import type { ICustomerCartLine, ICustomerCartSession, IShopCartLine, IShopProduct, IShopVariant } from "@/interface";

export function quantitiesOfShopLines(lines: IShopCartLine[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const line of lines) totals[line.variant.id] = (totals[line.variant.id] ?? 0) + line.quantity;
  return totals;
}

function variantOfLine(line: ICustomerCartLine): IShopVariant {
  return { id: line.variant_id, label: "", option_values: {}, sku: null, price_minor: line.unit_price_minor, in_stock: true, image_url: line.image_url, media: line.image_url ? [line.image_url] : [] };
}

function productOfLine(line: ICustomerCartLine, currency: string): IShopProduct {
  const variant = variantOfLine(line);
  return {
    id: line.product_id,
    name: line.display_name || line.name,
    unit: null,
    category: null,
    options: [],
    price_minor: line.unit_price_minor,
    currency,
    in_stock: true,
    image_url: line.image_url,
    media: variant.media,
    variants: [variant],
  };
}

/** The shop's cart lines for what the server holds, keeping the product details the shopper already tapped. */
export function shopLinesFromSession(session: Pick<ICustomerCartSession, "lines" | "currency">, known: IShopCartLine[]): IShopCartLine[] {
  const byVariant = new Map(known.map((line) => [line.variant.id, line]));
  return session.lines.map((line) => {
    const previous = byVariant.get(line.variant_id);
    const product = previous?.product ?? productOfLine(line, session.currency);
    const variant = { ...(previous?.variant ?? variantOfLine(line)), price_minor: line.unit_price_minor };
    return { product, variant, quantity: Number(line.quantity) };
  });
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
