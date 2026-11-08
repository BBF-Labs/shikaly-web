import { expect, test } from "@playwright/test";

import type { IOutboxEntry, IPosCheckoutRequest, IPosSale, ISyncOperationResult, ISyncStatus } from "@/interface";
import {
  applyResolution,
  blockedByDependency,
  createOutboxEntry,
  discardFromQueue,
  outboxLabel,
  retryInQueue,
  tillProductToPosProduct,
  CLOSED_SHIFT_REASON,
  classifyRequestFailure,
  countByStatus,
  canFlushOutbox,
  CASHIER_INVALID_REASON,
  createOfflineEntry,
  findClosedShiftConflict,
  latestSyncTime,
  markPending,
  markSyncing,
  normalizeQueue,
  outboxAuthorization,
  recoverInterrupted,
  replaceEntry,
  resolveOperationResult,
  retryEntry,
  syncableEntries,
  toDeviceSyncStates,
  toSyncOperation,
} from "@/lib";

const REQUEST = {
  operation_id: "11111111-1111-4111-8111-111111111111",
  branch_id: "b",
  device_id: "d",
  shift_id: "shift-1",
  lines: [],
  payments: [{ method: "cash", amount_minor: 5000 }],
} as unknown as IPosCheckoutRequest;

const PREVIEW = { receipt_number: "OFF-0481", total_minor: 5000, lines: [], created_at: "2026-10-19T08:00:00Z" } as unknown as IPosSale;

function entry(operationId: string, overrides: Partial<IOutboxEntry> = {}): IOutboxEntry {
  return { ...createOfflineEntry({ operationId, request: REQUEST, preview: PREVIEW, queuedAt: "2026-10-19T08:00:00Z", cashierUserId: "cashier-a" }), ...overrides };
}

test.describe("offline queue entries", () => {
  test("binds the sale to the shift it was rung up on", () => {
    const created = entry("op-1");
    expect(created.shiftId).toBe("shift-1");
    expect(created.status).toBe("pending");
    expect(created.attempts).toBe(0);
  });

  test("fills missing fields with defaults and drops junk", () => {
    const normalized = normalizeQueue([{ operationId: "op-1", request: REQUEST, preview: PREVIEW }, null, { nope: true }]);
    expect(normalized).toHaveLength(1);
    expect(normalized[0]).toMatchObject({ operationId: "op-1", status: "pending", attempts: 0, shiftId: "shift-1" });
    expect(normalizeQueue("garbage")).toEqual([]);
  });

  test("builds one sale operation keyed by the entry's operation id", () => {
    const operation = toSyncOperation(entry("op-1"));
    expect(operation.operation_id).toBe("op-1");
    expect(operation.type).toBe("sale");
    expect(operation.payload).toMatchObject({ receipt_number: "OFF-0481", total_minor: 5000, shift_id: "shift-1" });
  });

  test("sends the checkout contract: items, normalized payments and discount_minor", () => {
    const request = {
      ...REQUEST,
      lines: [{ variant_id: "v-1", display_name: "Tee, Red / M", quantity: 2, unit_price_minor: 2500, discount_minor: 0 }],
      cart_discount_minor: 300,
      payments: [{ method: "cash", amount_minor: 4700, tendered_minor: 5000 }],
    } as unknown as IPosCheckoutRequest;
    const operation = toSyncOperation({ ...entry("op-2"), request });
    expect(operation.payload).toMatchObject({
      operation_id: "op-2",
      discount_minor: 300,
      items: [{ variant_id: "v-1", quantity: 2, unit_price_minor: 2500 }],
      payments: [{ method: "cash", amount_minor: 5000 }],
    });
  });
});

test.describe("replaying results", () => {
  test("an applied operation is removed, a duplicate without error counts as accepted", () => {
    const results: ISyncOperationResult[] = [
      { operation_id: "op-1", result: "applied", detail: null },
      { operation_id: "op-2", result: "duplicate", detail: { error_code: null, message: null, status: "recorded" } },
    ];
    expect(applyResolution(entry("op-1"), resolveOperationResult(results, "op-1"))).toBeNull();
    expect(applyResolution(entry("op-2"), resolveOperationResult(results, "op-2"))).toBeNull();
  });

  test("a rejected operation keeps the server reason and does not block others", () => {
    const results: ISyncOperationResult[] = [
      { operation_id: "op-1", result: "rejected", detail: { error_code: "OPERATION_FAILED", message: "Negative stock for Paracetamol" } },
      { operation_id: "op-2", result: "applied", detail: null },
    ];
    const first = applyResolution(entry("op-1"), resolveOperationResult(results, "op-1"));
    expect(first).toMatchObject({ status: "conflict", lastError: "Negative stock for Paracetamol" });
    expect(applyResolution(entry("op-2"), resolveOperationResult(results, "op-2"))).toBeNull();
  });

  test("a non-stock rejection is a failure, and a replayed rejection stays rejected", () => {
    const failed = applyResolution(
      entry("op-1"),
      resolveOperationResult([{ operation_id: "op-1", result: "rejected", detail: { error_code: null, message: "Validation exploded" } }], "op-1"),
    );
    expect(failed?.status).toBe("failed");
    const replay = resolveOperationResult(
      [{ operation_id: "op-1", result: "duplicate", detail: { error_code: "OPERATION_FAILED", message: "Out of range" } }],
      "op-1",
    );
    expect(replay).toEqual({ kind: "rejected", reason: "Out of range" });
  });

  test("a missing result keeps the sale pending instead of dropping it", () => {
    const resolution = resolveOperationResult([], "op-1");
    expect(resolution.kind).toBe("unknown");
    expect(applyResolution(entry("op-1"), resolution)?.status).toBe("pending");
  });

  test("request failures: network and server errors retry later, client errors reject the sale", () => {
    expect(classifyRequestFailure(undefined)).toBe("retry-later");
    expect(classifyRequestFailure(503)).toBe("retry-later");
    expect(classifyRequestFailure(401)).toBe("retry-later");
    expect(classifyRequestFailure(422)).toBe("reject-sale");
  });
});

test.describe("queue transitions", () => {
  test("replaceEntry touches only the matching sale", () => {
    const next = replaceEntry([entry("op-1"), entry("op-2")], "op-1", (item) => markSyncing(item, "2026-10-19T09:00:00Z"));
    expect(next[0]).toMatchObject({ status: "syncing", attempts: 1 });
    expect(next[1].status).toBe("pending");
    expect(replaceEntry(next, "op-1", () => null).map((item) => item.operationId)).toEqual(["op-2"]);
  });

  test("retry mints a new operation id because the server remembers rejections", () => {
    const failed = entry("op-1", { status: "failed", lastError: "x", attempts: 2 });
    expect(retryEntry(failed, "op-9")).toMatchObject({ operationId: "op-9", status: "pending", lastError: null, attempts: 2 });
  });

  test("only pending sales are replayed and a cut-off sync goes back to pending", () => {
    const entries = [entry("a"), entry("b", { status: "failed" }), entry("c", { status: "conflict" }), entry("d", { status: "syncing" })];
    expect(syncableEntries(entries).map((item) => item.operationId)).toEqual(["a"]);
    expect(recoverInterrupted(entries).find((item) => item.operationId === "d")?.status).toBe("pending");
    expect(countByStatus(entries)).toEqual({ pending: 2, failed: 1, conflict: 1, total: 4 });
    expect(markPending(entry("e"), "later").lastError).toBe("later");
  });

  test("a sale whose shift was closed is a conflict, an open or unknown shift is not", () => {
    const sale = entry("op-1");
    expect(findClosedShiftConflict(sale, [{ id: "shift-1", status: "closed", closed_at: "2026-10-19T17:00:00Z" }])).toBe(CLOSED_SHIFT_REASON);
    expect(findClosedShiftConflict(sale, [{ id: "shift-1", status: "open", closed_at: null }])).toBeNull();
    expect(findClosedShiftConflict(sale, [])).toBeNull();
    expect(findClosedShiftConflict({ shiftId: null }, [{ id: "shift-1", status: "closed", closed_at: "x" }])).toBeNull();
  });
});

test.describe("sync card data", () => {
  const base: ISyncStatus = {
    device_id: "d1",
    name: "Front till",
    mode: "dual",
    app_version: null,
    online: true,
    last_sync_at: "2026-10-19T08:00:00Z",
    lease_expires_at: null,
    lease_expired: false,
    revoked: false,
    pending_conflicts_count: 0,
    applied_operations_count: 4,
  };

  test("maps devices to human states", () => {
    const states = toDeviceSyncStates(
      [base, { ...base, device_id: "d2", name: "Back till", pending_conflicts_count: 2 }, { ...base, device_id: "d3", name: "Old till", revoked: true }, { ...base, device_id: "d4", name: "Kiosk", online: false, last_sync_at: null }],
      (value) => `at ${value}`,
    );
    expect(states.map((state) => [state.name, state.status, state.detail])).toEqual([
      ["Front till", "synced", "Synced at 2026-10-19T08:00:00Z"],
      ["Back till", "queued", "2 conflicts to review"],
      ["Old till", "offline", "Unpaired"],
      ["Kiosk", "offline", "Never synced"],
    ]);
  });

  test("picks the latest sync time", () => {
    expect(latestSyncTime(null, "2026-10-19T08:00:00Z", "2026-10-19T09:00:00Z", undefined)).toBe("2026-10-19T09:00:00Z");
    expect(latestSyncTime(null, undefined)).toBeNull();
  });
});

test.describe("outbox beyond sales", () => {
  const SHIFT_OPEN = createOutboxEntry({
    operationId: "op-shift",
    kind: "shift_open",
    payload: { opening_cash_minor: 2000 },
    queuedAt: "2026-10-30T08:00:00Z",
    cashierUserId: "cashier-a",
    amountMinor: 2000,
    shiftId: "local:op-shift",
  });

  test("labels items for people, never by id", () => {
    expect(outboxLabel(entry("op-1"))).toBe("Sale #OFF-0481");
    expect(outboxLabel(SHIFT_OPEN)).toBe("Shift opened");
    expect(outboxLabel({ kind: "refund", reference: "SH-0481" })).toBe("Refund for #SH-0481");
  });

  test("maps each kind to its sync operation, refunds as returns", () => {
    expect(toSyncOperation(SHIFT_OPEN)).toMatchObject({ type: "shift_open", payload: { opening_cash_minor: 2000 } });
    const refund = createOutboxEntry({
      operationId: "op-refund",
      kind: "refund",
      payload: { order_id: "order-1", items: [], reason: "Damaged" },
      queuedAt: "2026-10-30T08:00:00Z",
      cashierUserId: "cashier-a",
    });
    expect(toSyncOperation(refund)).toMatchObject({ operation_id: "op-refund", type: "return", depends_on: null });
  });

  test("a sale on a shift opened offline waits for that shift and sends no local id", () => {
    const sale = entry("op-sale", { dependsOn: "op-shift", request: { ...REQUEST, shift_id: "local:op-shift" } });
    const operation = toSyncOperation(sale);
    expect(operation.depends_on).toBe("op-shift");
    expect(operation.payload).toMatchObject({ shift_id: null });
    expect(blockedByDependency(sale, [SHIFT_OPEN, sale])).toBe(true);
    expect(blockedByDependency(sale, [sale])).toBe(false);
  });

  test("retrying or discarding keeps dependants pointing at a real item", () => {
    const sale = entry("op-sale", { dependsOn: "op-shift" });
    const retried = retryInQueue([SHIFT_OPEN, sale], "op-shift", "op-shift-2");
    expect(retried.map((item) => item.operationId)).toEqual(["op-shift-2", "op-sale"]);
    expect(retried[1].dependsOn).toBe("op-shift-2");
    const discarded = discardFromQueue([SHIFT_OPEN, sale], "op-shift");
    expect(discarded).toHaveLength(1);
    expect(discarded[0].dependsOn).toBeNull();
  });

  test("turns a bootstrap product into a till product with stock and regulation", () => {
    const product = tillProductToPosProduct({
      id: "p-1",
      name: "Paracetamol",
      description: null,
      unit: "pack",
      category_id: "c-1",
      category: "Pharmacy",
      options: [],
      tracks_batches: true,
      prescription_class: "pom",
      is_returnable: true,
      return_window_days: null,
      image_url: null,
      variants: [
        {
          id: "v-1",
          label: null,
          display_name: null,
          option_values: {},
          sku: "PCM",
          barcode: "123",
          is_default: true,
          price_minor: 1500,
          currency: "GHS",
          low_stock_threshold: null,
          image_url: null,
          stock_quantity: 7,
        },
      ],
    });
    expect(product).toMatchObject({ category: "Pharmacy", price_min_minor: 1500, stock_qty: 7 });
    expect(product.variants[0]).toMatchObject({ display_name: "Paracetamol", is_regulated: true, barcode: "123" });
  });
});

test.describe("offline cashier attribution", () => {
  test("each queued operation keeps the cashier, shift and time it was rung up with", () => {
    const first = createOfflineEntry({
      operationId: "op-a",
      request: REQUEST,
      preview: PREVIEW,
      queuedAt: "2026-10-30T08:00:00Z",
      cashierUserId: "cashier-a",
    });
    const second = createOfflineEntry({
      operationId: "op-b",
      request: REQUEST,
      preview: PREVIEW,
      queuedAt: "2026-10-30T09:00:00Z",
      cashierUserId: "cashier-b",
    });
    const refund = createOutboxEntry({
      operationId: "op-r",
      kind: "refund",
      payload: { order_id: "order-1", items: [], reason: "Damaged" },
      queuedAt: "2026-10-30T10:00:00Z",
      cashierUserId: "cashier-b",
      shiftId: "shift-1",
    });
    const queue = normalizeQueue(JSON.parse(JSON.stringify([first, second, refund])));
    expect(queue.map((item) => toSyncOperation(item).payload)).toEqual([
      expect.objectContaining({ cashier_user_id: "cashier-a", shift_id: "shift-1", recorded_at: "2026-10-30T08:00:00Z" }),
      expect.objectContaining({ cashier_user_id: "cashier-b", shift_id: "shift-1", recorded_at: "2026-10-30T09:00:00Z" }),
      expect.objectContaining({ cashier_user_id: "cashier-b", shift_id: "shift-1", recorded_at: "2026-10-30T10:00:00Z" }),
    ]);
  });

  test("a shift opened offline sends no local shift id", () => {
    const open = createOutboxEntry({
      operationId: "op-shift",
      kind: "shift_open",
      payload: { opening_cash_minor: 0 },
      queuedAt: "2026-10-30T08:00:00Z",
      cashierUserId: "cashier-a",
      shiftId: "local:op-shift",
    });
    expect(toSyncOperation(open).payload).toMatchObject({ shift_id: null, cashier_user_id: "cashier-a" });
  });

  test("flushes on the device token with no cashier signed in", () => {
    expect(canFlushOutbox({ online: true, deviceToken: "device-token" })).toBe(true);
    expect(canFlushOutbox({ online: false, deviceToken: "device-token" })).toBe(false);
    expect(canFlushOutbox({ online: true, deviceToken: null })).toBe(false);
    expect(outboxAuthorization({ accessToken: null, isAuthenticated: false, locked: false })).toBeNull();
    expect(outboxAuthorization({ accessToken: "stale", isAuthenticated: true, locked: true })).toBeNull();
    expect(outboxAuthorization({ accessToken: "live", isAuthenticated: true, locked: false })).toBe("Bearer live");
  });

  test("a rejected cashier reads as a sentence, not a code", () => {
    const results: ISyncOperationResult[] = [
      { operation_id: "op-a", result: "rejected", detail: { error_code: "SYNC_CASHIER_INVALID", message: "Cashier invalid." } },
    ] as ISyncOperationResult[];
    expect(resolveOperationResult(results, "op-a")).toEqual({ kind: "rejected", reason: CASHIER_INVALID_REASON });
  });
});
