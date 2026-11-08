import type { ICartSession, ICartSessionActivity, IPosCartLine, IPosCartState, IPosSellable, TCartOp } from "@/interface";

const EPSILON = 1e-6;

export type TQuantities = Record<string, number>;

export function quantitiesOfCart(lines: IPosCartLine[]): TQuantities {
  const totals: TQuantities = {};
  for (const line of lines) totals[line.item.variant_id] = (totals[line.item.variant_id] ?? 0) + line.quantity;
  return totals;
}

export function quantitiesOfSession(session: { lines: Array<{ variant_id: string; quantity: number | string }> }): TQuantities {
  const totals: TQuantities = {};
  for (const line of session.lines) totals[line.variant_id] = (totals[line.variant_id] ?? 0) + Number(line.quantity);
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
  for (const [variantId, quantity] of Object.entries(local)) {
    if (Math.abs(quantity - (synced[variantId] ?? 0)) > EPSILON) ops.push({ type: "set_qty", variant_id: variantId, quantity });
  }
  for (const variantId of Object.keys(synced)) {
    if (!(variantId in local)) ops.push({ type: "remove", variant_id: variantId });
  }
  return ops;
}

function fallbackItem(line: ICartSession["lines"][number]): IPosSellable {
  return {
    variant_id: line.variant_id,
    product_id: line.product_id,
    name: line.name,
    label: "",
    display_name: line.display_name || line.name,
    sku: "",
    barcode: null,
    category: null,
    unit: null,
    price_minor: line.unit_price_minor,
    stock_qty: 0,
    image_url: line.image_url ?? null,
    option_values: {},
    is_regulated: line.requires_pharmacist,
    is_taxable: false,
    batch: null,
  };
}

/** Rebuilds the till's cart from the server's version, keeping lines (and their discounts) the till already has. */
export function applySessionToCart(cart: IPosCartState, session: Pick<ICartSession, "lines">, catalogue: IPosSellable[], makeLineId: () => string): IPosCartState {
  const byVariant = new Map(catalogue.map((item) => [item.variant_id, item]));
  const lines: IPosCartLine[] = [];

  for (const line of session.lines) {
    const existing = cart.lines.find((candidate) => candidate.item.variant_id === line.variant_id);
    lines.push(
      existing
        ? { ...existing, quantity: Number(line.quantity) }
        : { lineId: makeLineId(), item: byVariant.get(line.variant_id) ?? fallbackItem(line), quantity: Number(line.quantity), discount: null, override: null },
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
