import type { IPosPendingPayment, ISubscriptionInvoice, ISubscriptionPlan } from "@/interface";

export type TBillingTarget =
  | { kind: "plan"; plan: ISubscriptionPlan }
  | { kind: "invoice"; invoice: ISubscriptionInvoice };

export type TBillingPaymentState =
  | { phase: "idle" }
  | { phase: "review"; target: TBillingTarget }
  | { phase: "waiting"; invoice: ISubscriptionInvoice; payment: IPosPendingPayment; walletNumber: string | null }
  | { phase: "expired"; invoice: ISubscriptionInvoice; payment: IPosPendingPayment; walletNumber: string | null }
  | { phase: "failed"; invoice: ISubscriptionInvoice; reason: string | null }
  | { phase: "paid"; invoice: ISubscriptionInvoice };

export type TBillingPaymentAction =
  | { type: "open"; target: TBillingTarget }
  | { type: "started"; invoice: ISubscriptionInvoice; payment: IPosPendingPayment; walletNumber: string | null }
  | { type: "synced"; invoice: ISubscriptionInvoice }
  | { type: "expired" }
  | { type: "retry" }
  | { type: "close" };

export const IDLE_BILLING_PAYMENT: TBillingPaymentState = { phase: "idle" };

export function billingPaymentReducer(state: TBillingPaymentState, action: TBillingPaymentAction): TBillingPaymentState {
  switch (action.type) {
    case "open":
      return { phase: "review", target: action.target };
    case "started":
      return { phase: "waiting", invoice: action.invoice, payment: action.payment, walletNumber: action.walletNumber };
    case "expired":
      return state.phase === "waiting"
        ? { phase: "expired", invoice: state.invoice, payment: state.payment, walletNumber: state.walletNumber }
        : state;
    case "retry":
      return state.phase === "failed" || state.phase === "expired"
        ? { phase: "review", target: { kind: "invoice", invoice: state.invoice } }
        : state;
    case "close":
      return IDLE_BILLING_PAYMENT;
    case "synced": {
      if (state.phase !== "waiting" && state.phase !== "expired") return state;
      const { invoice } = action;
      if (invoice.status === "paid") return { phase: "paid", invoice };
      if (invoice.status === "failed" || invoice.status === "void") {
        return { phase: "failed", invoice, reason: invoice.failure_reason };
      }
      return state;
    }
  }
}

export function isBillingPaymentOpen(state: TBillingPaymentState): boolean {
  return state.phase !== "idle";
}

export function isAwaitingBillingPayment(state: TBillingPaymentState): boolean {
  return state.phase === "waiting" || state.phase === "expired";
}

export function findInvoice(
  invoices: readonly ISubscriptionInvoice[] | undefined,
  invoiceId: string | null,
): ISubscriptionInvoice | null {
  if (!invoiceId) return null;
  return invoices?.find((invoice) => invoice.id === invoiceId) ?? null;
}

export function isPaidUpgrade({
  target,
  current,
  priceMinor,
}: {
  target: Pick<ISubscriptionPlan, "tier_rank" | "code">;
  current: Pick<ISubscriptionPlan, "tier_rank" | "code"> | undefined;
  priceMinor: number;
}): boolean {
  if (priceMinor <= 0) return false;
  if (!current) return true;
  if (target.code === current.code) return false;
  return (target.tier_rank ?? 0) > (current.tier_rank ?? 0);
}

export function isPlanDowngrade(
  target: Pick<ISubscriptionPlan, "tier_rank">,
  current: Pick<ISubscriptionPlan, "tier_rank"> | undefined,
): boolean {
  return !!current && (target.tier_rank ?? 0) < (current.tier_rank ?? 0);
}
