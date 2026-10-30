import "fake-indexeddb/auto";

import { expect, test } from "@playwright/test";

import type { IPosSale, ITillIdentity, ITillProduct } from "@/interface";
import {
  createOutboxEntry,
  deleteOutboxEntry,
  findTillReceipt,
  getTillIdentity,
  getTillSection,
  listOutbox,
  listTillProducts,
  putOutboxEntry,
  putTillProducts,
  replaceOutbox,
  saveTillIdentity,
  saveTillReceipt,
  saveTillSection,
  wipeTillDb,
} from "@/lib";

const IDENTITY: ITillIdentity = {
  device_id: "device-1",
  device_token: "sdt_secret",
  name: "Counter Till",
  business_id: "business-1",
  business_name: "Ama's Shop",
  business_logo_url: null,
  currency: "GHS",
  country_code: "GH",
  branch_id: "branch-1",
  branch_name: "Osu",
  paired_at: "2026-10-30T08:00:00Z",
};

function product(id: string): ITillProduct {
  return {
    id,
    name: `Product ${id}`,
    description: null,
    unit: null,
    category_id: null,
    category: null,
    options: [],
    tracks_batches: false,
    prescription_class: "none",
    is_returnable: true,
    return_window_days: null,
    image_url: null,
    variants: [],
  };
}

function outbox(operationId: string, queuedAt: string) {
  return createOutboxEntry({ operationId, kind: "shift_open", payload: { opening_cash_minor: 1000 }, queuedAt, cashierUserId: "cashier-a" });
}

test.beforeEach(async () => {
  await wipeTillDb();
});

test.describe("till IndexedDB store", () => {
  test("keeps the till identity and wipes it", async () => {
    expect(await getTillIdentity()).toBeNull();
    await saveTillIdentity(IDENTITY);
    expect(await getTillIdentity()).toEqual(IDENTITY);
    await wipeTillDb();
    expect(await getTillIdentity()).toBeNull();
  });

  test("stores bootstrap sections by name and products by id", async () => {
    await saveTillSection({ section: "branch", version: "v1", data: { name: "Osu" }, fetched_at: "2026-10-30T08:00:00Z" });
    await putTillProducts([product("p-1"), product("p-2")]);
    await putTillProducts([product("p-2")]);
    expect((await getTillSection("branch"))?.data).toEqual({ name: "Osu" });
    expect(await getTillSection("products")).toBeNull();
    expect((await listTillProducts()).map((item) => item.id).sort()).toEqual(["p-1", "p-2"]);
  });

  test("lists the outbox oldest first and replaces or removes entries", async () => {
    await putOutboxEntry(outbox("op-b", "2026-10-30T09:00:00Z"));
    await putOutboxEntry(outbox("op-a", "2026-10-30T08:00:00Z"));
    expect((await listOutbox()).map((entry) => entry.operationId)).toEqual(["op-a", "op-b"]);

    await deleteOutboxEntry("op-a");
    expect((await listOutbox()).map((entry) => entry.operationId)).toEqual(["op-b"]);

    await replaceOutbox([outbox("op-c", "2026-10-30T10:00:00Z")]);
    expect((await listOutbox()).map((entry) => entry.operationId)).toEqual(["op-c"]);
  });

  test("finds a kept receipt by number, ignoring case", async () => {
    await saveTillReceipt({ id: "order-1", receipt_number: "SH-0481", total_minor: 500, lines: [] } as unknown as IPosSale);
    expect((await findTillReceipt("sh-0481"))?.id).toBe("order-1");
    expect(await findTillReceipt("SH-9999")).toBeNull();
  });
});
