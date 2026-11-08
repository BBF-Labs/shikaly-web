import type { IPosPendingPayment, IPosSale } from "@/interface";

export type TPendingPaymentState =
  | { phase: "idle" }
  | { phase: "waiting"; order: IPosSale; payment: IPosPendingPayment }
  | { phase: "expired"; order: IPosSale; payment: IPosPendingPayment }
  | { phase: "failed"; order: IPosSale; reason: string | null }
  | { phase: "completed"; sale: IPosSale }
  | { phase: "cancelled" };

export type TPendingPaymentAction =
  | { type: "begin"; order: IPosSale; payment: IPosPendingPayment }
  | { type: "synced"; order: IPosSale }
  | { type: "expired" }
  | { type: "completed"; sale: IPosSale }
  | { type: "cancelled" }
  | { type: "reset" };

export const IDLE_PENDING_PAYMENT: TPendingPaymentState = { phase: "idle" };

const EXPIRY_GRACE_SECONDS = 3;
const SECOND_MS = 1000;
const SECONDS_PER_MINUTE = 60;

export function secondsUntil(expiresAt: string | null | undefined, now: number): number {
  if (!expiresAt) return 0;
  const target = Date.parse(expiresAt);
  if (Number.isNaN(target)) return 0;
  return Math.max(0, Math.ceil((target - now) / SECOND_MS));
}

export function hasExpired(expiresAt: string | null | undefined, now: number): boolean {
  if (!expiresAt) return false;
  const target = Date.parse(expiresAt);
  if (Number.isNaN(target)) return false;
  return now >= target + EXPIRY_GRACE_SECONDS * SECOND_MS;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / SECONDS_PER_MINUTE);
  const seconds = safe % SECONDS_PER_MINUTE;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function derivePhase(order: IPosSale, previous: TPendingPaymentState): TPendingPaymentState {
  const payment = order.payment ?? null;
  if (order.status === "completed") return { phase: "completed", sale: order };
  if (payment?.status === "succeeded" && order.status !== "voided") return previous;
  if (payment?.status === "failed") return { phase: "failed", order, reason: payment.failure_reason };
  if (payment?.status === "abandoned" && order.status === "voided") return { phase: "cancelled" };
  if (order.status === "voided") return { phase: "cancelled" };
  if (payment?.status === "abandoned") {
    return { phase: "expired", order, payment };
  }
  if (payment) return { phase: "waiting", order, payment };
  return previous;
}

export function pendingPaymentReducer(
  state: TPendingPaymentState,
  action: TPendingPaymentAction,
): TPendingPaymentState {
  switch (action.type) {
    case "begin":
      return { phase: "waiting", order: action.order, payment: action.payment };
    case "reset":
      return IDLE_PENDING_PAYMENT;
    case "completed":
      return state.phase === "idle" ? state : { phase: "completed", sale: action.sale };
    case "cancelled":
      return state.phase === "idle" ? state : { phase: "cancelled" };
    case "expired":
      return state.phase === "waiting" ? { phase: "expired", order: state.order, payment: state.payment } : state;
    case "synced":
      if (state.phase !== "waiting" && state.phase !== "expired") return state;
      return derivePhase(action.order, state);
  }
}

export function isPendingPaymentOpen(state: TPendingPaymentState): boolean {
  return state.phase === "waiting" || state.phase === "expired" || state.phase === "failed";
}

export function shouldPollOrder({
  phase,
  socketConnected,
}: {
  phase: TPendingPaymentState["phase"];
  socketConnected: boolean;
}): boolean {
  return (phase === "waiting" || phase === "expired") && !socketConnected;
}
