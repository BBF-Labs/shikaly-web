import { expect, test } from "@playwright/test";

import type { IOutboxEntry } from "@/interface";
import {
  blockedByDependency,
  canCreateProductOffline,
  createOfflineEntry,
  createProductOutboxEntry,
  keepPendingProducts,
  normalizeQueue,
  offlineTillProduct,
  pendingProductIds,
  productCreateDependencies,
  toOfflineProductPayload,
  toSyncOperation,
} from "@/lib";

const request = { name: "Shea butter", price_minor: 1500, sku: "SB-1", unit: "piece", category_id: "cat-1" };
const payload = toOfflineProductPayload({ request, productId: "prod-1", variantId: "var-1", currency: "GHS" });
const createEntry = createProductOutboxEntry({ operationId: "op-create", payload, queuedAt: "2026-11-01T10:00:00.000Z", cashierUserId: "u1" });

test("only plain products can be created offline", () => {
  expect(canCreateProductOffline(request)).toBe(true);
  expect(canCreateProductOffline({ ...request, options: [{ name: "Size", values: ["S"] }] })).toBe(false);
});

test("the product_create op carries the agreed payload with the device's ids", () => {
  const operation = toSyncOperation(createEntry);
  expect(operation.type).toBe("product_create");
  expect(operation.payload).toMatchObject({
    product_id: "prod-1",
    variant_id: "var-1",
    name: "Shea butter",
    sku: "SB-1",
    price_minor: 1500,
    currency: "GHS",
    category_id: "cat-1",
  });
  expect(operation.payload).not.toHaveProperty("shift_id");
});

test("the offline product joins the till catalogue with the same ids", () => {
  const product = offlineTillProduct(payload, request, "Skin care");
  expect(product.id).toBe("prod-1");
  expect(product.variants[0]?.id).toBe("var-1");
  expect(product.category).toBe("Skin care");
  expect(product.pending_sync).toBe(true);
});

test("a sale selling an offline product waits for its create", () => {
  const deps = productCreateDependencies([createEntry], ["prod-1", "prod-2"]);
  expect(deps).toEqual(["op-create"]);

  const sale = createOfflineEntry({
    operationId: "op-sale",
    request: { lines: [], payments: [] } as never,
    preview: { total_minor: 1500, receipt_number: "R-1", created_at: "2026-11-01T10:01:00.000Z" } as never,
    queuedAt: "2026-11-01T10:01:00.000Z",
    cashierUserId: "u1",
    dependsOn: "op-shift",
    waitsFor: deps,
  });
  expect(toSyncOperation(sale).depends_on).toBe("op-shift");
  expect(blockedByDependency(sale, [createEntry, sale])).toBe(true);
  expect(blockedByDependency(sale, [sale])).toBe(false);
  expect(normalizeQueue([createEntry, sale]).map((entry: IOutboxEntry) => entry.kind)).toEqual(["product_create", "sale"]);
  expect(normalizeQueue([sale])[0]?.waitsFor).toEqual(["op-create"]);
});

test("a re-download keeps offline products until the server has them", () => {
  const local = offlineTillProduct(payload, request, null);
  const pending = pendingProductIds([createEntry]);
  expect(keepPendingProducts([local], [], pending)).toEqual([local]);
  expect(keepPendingProducts([local], [{ ...local, pending_sync: false }], pending)).toEqual([]);
  expect(keepPendingProducts([local], [], new Set())).toEqual([]);
});
