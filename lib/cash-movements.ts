import type { ICashMovement, ICreateCashMovementRequest, IOutboxEntry, TCashMovementType } from "@/interface";

export const CASH_MOVEMENT_TYPES: readonly { value: TCashMovementType; label: string; hint: string }[] = [
  { value: "pay_in", label: "Pay-in", hint: "Cash added to the drawer, like extra change." },
  { value: "payout", label: "Payout", hint: "Cash paid out of the drawer, like a delivery or small expense." },
  { value: "drop", label: "Drop", hint: "Cash taken to the safe or bank to keep the drawer light." },
];

export const CASH_MOVEMENT_REASON_MAX = 120;
export const CASH_MOVEMENT_NOTE_MAX = 500;

export function cashMovementLabel(type: TCashMovementType): string {
  return CASH_MOVEMENT_TYPES.find((option) => option.value === type)?.label ?? "Cash in/out";
}

/** "Payout: Fuel for delivery", as the Sync screen and the shift close list name it. */
export function describeCashMovement(movement: Pick<ICashMovement, "type" | "reason">): string {
  const reason = movement.reason.trim();
  return reason ? `${cashMovementLabel(movement.type)}: ${reason}` : cashMovementLabel(movement.type);
}

/** What a movement does to the drawer: pay-ins add, payouts and drops take away. */
export function cashMovementEffectMinor(movement: Pick<ICashMovement, "type" | "amount_minor">): number {
  return movement.type === "pay_in" ? movement.amount_minor : -movement.amount_minor;
}

export function cashMovementTotals(movements: readonly Pick<ICashMovement, "type" | "amount_minor">[]) {
  const totals = { payInsMinor: 0, payoutsMinor: 0, dropsMinor: 0, netMinor: 0 };
  for (const movement of movements) {
    if (movement.type === "pay_in") totals.payInsMinor += movement.amount_minor;
    else if (movement.type === "payout") totals.payoutsMinor += movement.amount_minor;
    else totals.dropsMinor += movement.amount_minor;
    totals.netMinor += cashMovementEffectMinor(movement);
  }
  return totals;
}

/** Why a cash movement can't be saved yet, or null when it can. */
export function validateCashMovement(draft: { amountMinor: number; reason: string }): string | null {
  if (!Number.isInteger(draft.amountMinor) || draft.amountMinor <= 0) return "Enter an amount.";
  if (!draft.reason.trim()) return "Add a reason, so the manager knows what the cash was for.";
  if (draft.reason.trim().length > CASH_MOVEMENT_REASON_MAX) return `Keep the reason under ${CASH_MOVEMENT_REASON_MAX} characters.`;
  return null;
}

export function toCashMovementRequest(
  draft: { type: TCashMovementType; amountMinor: number; reason: string; note: string },
  clientOperationId: string,
): ICreateCashMovementRequest {
  const note = draft.note.trim();
  return {
    type: draft.type,
    amount_minor: draft.amountMinor,
    reason: draft.reason.trim(),
    note: note === "" ? null : note.slice(0, CASH_MOVEMENT_NOTE_MAX),
    client_operation_id: clientOperationId,
  };
}

function isMovementType(value: unknown): value is TCashMovementType {
  return value === "pay_in" || value === "payout" || value === "drop";
}

/**
 * The shift's movements as the close screen lists them: the server's, plus those still waiting in
 * this till's outbox for the same shift (skipping any the server already has).
 */
export function mergeCashMovements(
  shiftId: string,
  saved: readonly ICashMovement[],
  outbox: readonly IOutboxEntry[],
): ICashMovement[] {
  const known = new Set(saved.map((movement) => movement.id));
  const queued = outbox.flatMap((entry): ICashMovement[] => {
    if (entry.kind !== "cash_movement" || entry.shiftId !== shiftId || !entry.payload) return [];
    const payload = entry.payload;
    const id = typeof payload.client_operation_id === "string" ? payload.client_operation_id : entry.operationId;
    if (known.has(id) || !isMovementType(payload.type) || typeof payload.amount_minor !== "number") return [];
    return [
      {
        id,
        shift_id: shiftId,
        type: payload.type,
        amount_minor: payload.amount_minor,
        reason: typeof payload.reason === "string" ? payload.reason : "",
        note: typeof payload.note === "string" ? payload.note : null,
        recorded_at: entry.queuedAt,
      },
    ];
  });
  return [...saved, ...queued].sort((a, b) => Date.parse(a.recorded_at) - Date.parse(b.recorded_at));
}
