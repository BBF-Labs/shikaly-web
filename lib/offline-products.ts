import type { ICreateProductRequest, IOutboxEntry, ITillProduct } from "@/interface";

import { createOutboxEntry } from "./offline-queue";

// The `product_create` sync payload, agreed with the backend: the device mints both ids and the server keeps them.
export interface IOfflineProductPayload {
  product_id: string;
  variant_id: string;
  name: string;
  sku?: string | null;
  barcode?: string | null;
  category_id?: string | null;
  category_name?: string | null;
  unit?: string | null;
  price_minor: number;
  cost_price_minor?: number | null;
  currency?: string | null;
  opening_quantity?: number | null;
  low_stock_threshold?: number | null;
}

export const OFFLINE_PRODUCT_OPTIONS_MESSAGE =
  "Products with options need a connection. Add it without options for now, or try again when you're back online.";

export const OFFLINE_PRODUCT_UNPAIRED_MESSAGE =
  "You're offline. Products can only be added offline on a paired till. Try again when you're back online.";

// Only a plain product (one variant) can be created offline.
export function canCreateProductOffline(request: ICreateProductRequest): boolean {
  return !request.options?.length && !request.variants?.length;
}

export function toOfflineProductPayload({
  request,
  productId,
  variantId,
  currency,
}: {
  request: ICreateProductRequest;
  productId: string;
  variantId: string;
  currency: string | null;
}): IOfflineProductPayload {
  return {
    product_id: productId,
    variant_id: variantId,
    name: request.name,
    sku: request.sku ?? null,
    barcode: request.barcode ?? null,
    category_id: request.category_id ?? null,
    category_name: request.category_name ?? null,
    unit: request.unit ?? null,
    price_minor: request.price_minor ?? 0,
    cost_price_minor: request.cost_price_minor ?? null,
    currency,
    opening_quantity: 0,
    low_stock_threshold: request.low_stock_threshold ?? null,
  };
}

// The same product as the till's IndexedDB catalogue holds it, marked as waiting to sync.
export function offlineTillProduct(
  payload: IOfflineProductPayload,
  request: ICreateProductRequest,
  categoryName: string | null,
): ITillProduct {
  return {
    id: payload.product_id,
    name: payload.name,
    description: request.description ?? null,
    unit: payload.unit ?? null,
    category_id: payload.category_id ?? null,
    category: categoryName ?? payload.category_name ?? null,
    options: [],
    tracks_batches: request.tracks_batches ?? false,
    prescription_class: request.prescription_class ?? "none",
    is_returnable: request.is_returnable ?? true,
    return_window_days: request.return_window_days ?? null,
    image_url: null,
    pending_sync: true,
    variants: [
      {
        id: payload.variant_id,
        label: null,
        display_name: null,
        option_values: {},
        sku: payload.sku ?? null,
        barcode: payload.barcode ?? null,
        is_default: true,
        price_minor: payload.price_minor,
        currency: payload.currency ?? null,
        low_stock_threshold: payload.low_stock_threshold ?? null,
        image_url: null,
        stock_quantity: payload.opening_quantity ?? 0,
      },
    ],
  };
}

export function createProductOutboxEntry({
  operationId,
  payload,
  queuedAt,
  cashierUserId,
}: {
  operationId: string;
  payload: IOfflineProductPayload;
  queuedAt: string;
  cashierUserId: string | null;
}): IOutboxEntry {
  return createOutboxEntry({
    operationId,
    kind: "product_create",
    payload: { ...payload },
    queuedAt,
    cashierUserId,
    reference: payload.name,
  });
}

// Product ids that still only exist on this device, from the outbox's queued creates.
export function pendingProductIds(entries: readonly IOutboxEntry[]): Set<string> {
  const ids = new Set<string>();
  for (const entry of entries) {
    const productId = entry.kind === "product_create" ? entry.payload?.product_id : null;
    if (typeof productId === "string") ids.add(productId);
  }
  return ids;
}

// The queued product creates a sale has to wait for, one per product in it that only exists here.
export function productCreateDependencies(entries: readonly IOutboxEntry[], productIds: Iterable<string>): string[] {
  const wanted = new Set(productIds);
  return entries
    .filter((entry) => entry.kind === "product_create" && wanted.has(entry.payload?.product_id as string))
    .map((entry) => entry.operationId);
}

// A product re-download replaces the store; products still waiting for their create to sync are put back.
export function keepPendingProducts(
  local: readonly ITillProduct[],
  fresh: readonly ITillProduct[],
  pendingIds: ReadonlySet<string>,
): ITillProduct[] {
  const freshIds = new Set(fresh.map((product) => product.id));
  return local.filter((product) => product.pending_sync && pendingIds.has(product.id) && !freshIds.has(product.id));
}
