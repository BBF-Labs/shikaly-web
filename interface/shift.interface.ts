/**
 * Cashier shifts (MOD-POS `pos_sessions`). `/v1/shifts/**` are 501 stubs on the backend today, so
 * these are hand-written from docs/modules/pos.md and the §21.4 spec — confirm them against a real
 * response when MOD-POS lands. Every amount is integer pesewas (`*_minor`).
 */

export type TShiftStatus = "open" | "closed";

/** How a sale was paid. */
export type TTenderMethod = "cash" | "momo" | "card";

/** One denomination line of a cash count. */
export interface ICashCountLine {
  /** The denomination's id, e.g. `note-20000` or `coin-50` (a GH₵2 note and a GH₵2 coin are both 200). */
  denomination: string;
  kind: "note" | "coin";
  value_minor: number;
  quantity: number;
}

/** One tender's takings over the shift. */
export interface IShiftTenderTotal {
  method: TTenderMethod;
  amount_minor: number;
  count: number;
}

/**
 * The reconciliation the backend works out once the blind count is in (C5). Only present after
 * `POST /v1/shifts/cash-up`, so the expected cash is never on screen while the cashier counts.
 */
export interface IShiftSummary {
  counted_cash_minor: number;
  expected_cash_minor: number;
  /** `counted - expected`: positive is over, negative is short. */
  cash_difference_minor: number;
  cash_sales_minor: number;
  cash_refunds_minor: number;
  // Cash movements over the shift; expected cash = float + cash sales − cash refunds + pay-ins − payouts − drops.
  pay_ins_minor?: number;
  payouts_minor?: number;
  drops_minor?: number;
  /** Every tender's takings, cash included. */
  tenders: IShiftTenderTotal[];
  gross_sales_minor: number;
  refunds_minor: number;
  refunds_count: number;
  receipts_count: number;
  denominations: ICashCountLine[];
  note: string | null;
  counted_at: string;
}

/** `GET /v1/shifts/current` (data is null when the cashier has no open shift), `POST /v1/shifts/start`. */
export interface IShift {
  id: string;
  business_id: string;
  branch_id: string;
  device_id: string | null;
  user_id: string;
  cashier_name: string | null;
  status: TShiftStatus;
  opening_cash_minor: number;
  opened_at: string;
  closed_at: string | null;
  /** Null until the blind count has been submitted. */
  summary: IShiftSummary | null;
}

/** `POST /v1/shifts/start`, sent with an `Idempotency-Key` header. */
export interface IStartShiftRequest {
  opening_cash_minor: number;
  branch_id: string;
  device_id: string;
}

/** `POST /v1/shifts/cash-up`, sent with an `Idempotency-Key` header. */
export interface ICashUpRequest {
  shift_id?: string | null;
  device_id?: string | null;
  counted_cash_minor: number;
  denominations?: ICashCountLine[];
  note?: string | null;
  notes?: string | null;
}

/** `POST /v1/shifts/end`. */
export interface IEndShiftRequest {
  shift_id?: string | null;
  device_id?: string | null;
  counted_cash_minor?: number | null;
  notes?: string | null;
}

/** Cash put into or taken out of the drawer during a shift, outside a sale. */
export type TCashMovementType = "pay_in" | "payout" | "drop";

/** `GET /v1/pos/shifts/{shift}/cash-movements`. */
export interface ICashMovement {
  id: string;
  shift_id: string;
  type: TCashMovementType;
  amount_minor: number;
  reason: string;
  note: string | null;
  actor_name?: string | null;
  recorded_at: string;
}

/** `POST /v1/pos/shifts/{shift}/cash-movements` (also the `cash_movement` sync operation's payload). */
export interface ICreateCashMovementRequest {
  type: TCashMovementType;
  amount_minor: number;
  reason: string;
  note: string | null;
  client_operation_id: string;
}
