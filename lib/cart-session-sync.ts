import type { ICartSession, ICartSessionActivity, IPosCartLine, IPosCartState, IPosProduct, TCartOp } from "@/interface";

const EPSILON = 1e-6;

export type TQuantities = Record<string, number>;

export function quantitiesOfCart(lines: IPosCartLine[]): TQuantities {
  const totals: TQuantities = {};
  for (const line of lines) totals[line.product.id] = (totals[line.product.id] ?? 0) + line.quantity;
  return totals;
}

export function quantitiesOfSession(session: { lines: Array<{ product_id: string; quantity: number | string }> }): TQuantities {
  const totals: TQuantities = {};
  for (const line of session.lines) totals[line.product_id] = (totals[line.product_id] ?? 0) + Number(line.quantity);
  return totals;
}

export function sameQuantities(a: TQuantities, b: TQuantities): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    if (Math.abs((a[key] ?? 0) - (b[key] ?? 0)) > EPSILON) return false;
  }
  return true;
}

/** The edits that turn what the server holds (`synced`) into what the till shows (`local`). */
export function diffToOps(local: TQuantities, synced: TQuantities): TCartOp[] {
  const ops: TCartOp[] = [];
  for (const [productId, quantity] of Object.entries(local)) {
    if (Math.abs(quantity - (synced[productId] ?? 0)) > EPSILON) ops.push({ type: "set_qty", product_id: productId, quantity });
  }
  for (const productId of Object.keys(synced)) {
    if (!(productId in local)) ops.push({ type: "remove", product_id: productId });
  }
  return ops;
}

function fallbackProduct(line: ICartSession["lines"][number]): IPosProduct {
  return {
    id: line.product_id,
    name: line.name,
    sku: "",
    barcode: null,
    category: null,
    unit: null,
    price_minor: line.unit_price_minor,
    stock_qty: 0,
    is_regulated: line.requires_pharmacist,
    is_taxable: false,
    batch: null,
  };
}

/** Rebuilds the till's cart from the server's version, keeping lines (and their discounts) the till already has. */
export function applySessionToCart(cart: IPosCartState, session: Pick<ICartSession, "lines">, catalogue: IPosProduct[], makeLineId: () => string): IPosCartState {
  const byProduct = new Map(catalogue.map((product) => [product.id, product]));
  const kept = new Set<string>();
  const lines: IPosCartLine[] = [];

  for (const line of session.lines) {
    const existing = cart.lines.find((candidate) => candidate.product.id === line.product_id);
    kept.add(line.product_id);
    lines.push(
      existing
        ? { ...existing, quantity: Number(line.quantity) }
        : { lineId: makeLineId(), product: byProduct.get(line.product_id) ?? fallbackProduct(line), quantity: Number(line.quantity), discount: null, override: null },
    );
  }

  return { ...cart, lines };
}

/** Plain-language notes for what the other side changed, ready for a toast. */
export function describeRemoteChanges(activity: ICartSessionActivity[], isMine: (entry: ICartSessionActivity) => boolean): string[] {
  const notes: string[] = [];
  for (const entry of activity) {
    if (isMine(entry)) continue;
    const who = entry.actor === "customer" ? "Customer" : "A colleague";
    for (const change of entry.data?.changes ?? []) {
      if (change.type === "added") notes.push(`${who} added ${change.name}`);
      else if (change.type === "removed") notes.push(`${who} removed ${change.name}`);
      else if (change.type === "changed") notes.push(`${who} changed ${change.name} to ${change.to}`);
      else if (change.type === "approval_cleared") notes.push("The pharmacist approval was cleared because the medicines changed");
      else if (change.type === "unavailable") notes.push(`${change.name} is no longer available`);
    }
  }
  return notes;
}
