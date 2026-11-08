import { expect, test } from "@playwright/test";

import type { ICashMovement } from "@/interface";
import {
  cashMovementTotals,
  createOutboxEntry,
  describeCashMovement,
  mergeCashMovements,
  outboxLabel,
  toCashMovementRequest,
  toSyncOperation,
  validateCashMovement,
} from "@/lib";

const SHIFT = "shift-1";

function movement(id: string, type: ICashMovement["type"], amount: number, at: string): ICashMovement {
  return { id, shift_id: SHIFT, type, amount_minor: amount, reason: "Float top-up", note: null, recorded_at: at };
}

test.describe("cash movements", () => {
  test("pay-ins add to the drawer, payouts and drops take away", () => {
    const totals = cashMovementTotals([
      movement("a", "pay_in", 5000, "2026-10-30T08:00:00Z"),
      movement("b", "payout", 1200, "2026-10-30T09:00:00Z"),
      movement("c", "drop", 20000, "2026-10-30T10:00:00Z"),
    ]);
    expect(totals).toEqual({ payInsMinor: 5000, payoutsMinor: 1200, dropsMinor: 20000, netMinor: -16200 });
  });

  test("needs an amount and a reason", () => {
    expect(validateCashMovement({ amountMinor: 0, reason: "x" })).toBe("Enter an amount.");
    expect(validateCashMovement({ amountMinor: 100, reason: "  " })).toMatch(/reason/);
    expect(validateCashMovement({ amountMinor: 100, reason: "Fuel" })).toBeNull();
  });

  test("builds the request with a trimmed reason and a null empty note", () => {
    expect(toCashMovementRequest({ type: "payout", amountMinor: 1500, reason: " Fuel ", note: " " }, "op-1")).toEqual({
      type: "payout",
      amount_minor: 1500,
      reason: "Fuel",
      note: null,
      client_operation_id: "op-1",
    });
  });

  test("queues as a cash_movement sync operation with attribution and a human label", () => {
    const body = toCashMovementRequest({ type: "drop", amountMinor: 20000, reason: "To the safe", note: "" }, "op-2");
    const entry = createOutboxEntry({
      operationId: "op-2",
      kind: "cash_movement",
      payload: { ...body },
      queuedAt: "2026-10-30T10:00:00Z",
      cashierUserId: "user-1",
      amountMinor: 20000,
      reference: describeCashMovement(body),
      shiftId: SHIFT,
    });
    const operation = toSyncOperation(entry);
    expect(operation.type).toBe("cash_movement");
    expect(operation.payload).toMatchObject({ type: "drop", amount_minor: 20000, shift_id: SHIFT, cashier_user_id: "user-1", recorded_at: "2026-10-30T10:00:00Z" });
    expect(outboxLabel(entry)).toBe("Drop: To the safe");
  });

  test("lists queued movements for the shift beside the saved ones, once each", () => {
    const saved = [movement("op-1", "pay_in", 5000, "2026-10-30T08:00:00Z")];
    const queued = ["op-1", "op-3"].map((id) =>
      createOutboxEntry({
        operationId: id,
        kind: "cash_movement",
        payload: { type: "payout", amount_minor: 700, reason: "Water", note: null, client_operation_id: id },
        queuedAt: "2026-10-30T09:00:00Z",
        cashierUserId: null,
        shiftId: SHIFT,
      }),
    );
    const merged = mergeCashMovements(SHIFT, saved, queued);
    expect(merged.map((item) => item.id)).toEqual(["op-1", "op-3"]);
    expect(mergeCashMovements("other", [], queued)).toEqual([]);
  });
});
