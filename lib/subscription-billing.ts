import type {
  IBillingPaymentDetails,
  ICurrentSubscription,
  IPlanChangePaymentRequired,
  IPlanLimitError,
  ISubscriptionChange,
  ISubscriptionInvoice,
  TBillingChannel,
  TChangePlanResult,
  TInvoiceKind,
  TInvoiceStatus,
} from "@/interface";

import { API_ERROR_CODES } from "./constants";
import { describeRequestError, getErrorCode, getErrorStatus } from "./errors";
import { toProviderNetwork } from "./pos-payments";
import type { StatusVariant } from "./status-variant";

export const SUBSCRIPTIONS_MANAGE_PERMISSION = "subscriptions.manage";

const PLAN_LIMIT_HTTP_STATUS = 402;

const LIMIT_LABELS: Record<string, { singular: string; plural: string }> = {
  branches: { singular: "branch", plural: "branches" },
  devices: { singular: "till", plural: "tills" },
  staff: { singular: "staff seat", plural: "staff seats" },
  locations: { singular: "storage location", plural: "storage locations" },
};

export const INVOICE_STATUS_FILTERS: readonly TInvoiceStatus[] = ["open", "failed", "paid", "draft", "void"];

const INVOICE_STATUS_LABELS: Record<TInvoiceStatus, string> = {
  draft: "Draft",
  open: "Awaiting payment",
  paid: "Paid",
  failed: "Payment failed",
  void: "Voided",
};

const INVOICE_STATUS_VARIANTS: Record<TInvoiceStatus, StatusVariant> = {
  draft: "muted",
  open: "warning",
  paid: "success",
  failed: "destructive",
  void: "muted",
};

const INVOICE_KIND_LABELS: Record<TInvoiceKind, string> = {
  upgrade: "Plan upgrade",
  subscribe: "New subscription",
  renewal: "Renewal",
  addon: "Add-on",
};

const SUBSCRIPTION_ERROR_MESSAGES: Record<string, string> = {
  [API_ERROR_CODES.PLAN_NOT_AVAILABLE]: "That plan isn't available right now. Pick another plan or contact support.",
  [API_ERROR_CODES.PLAN_PRICE_UNAVAILABLE]:
    "That plan has no price in your business currency yet. Contact support to switch to it.",
  [API_ERROR_CODES.INVALID_SUBSCRIPTION_TRANSITION]:
    "That plan change isn't possible from your current subscription. Refresh and check its status.",
  [API_ERROR_CODES.SUBSCRIPTION_NOT_CANCELABLE]: "This subscription can't be cancelled in its current state.",
  [API_ERROR_CODES.INVOICE_NOT_PAYABLE]: "This invoice can't be paid any more. It may already be settled or voided.",
  [API_ERROR_CODES.INVOICE_NOT_FOUND]: "We couldn't find that invoice. Refresh the list and try again.",
  [API_ERROR_CODES.IDEMPOTENCY_KEY_REQUIRED]: "The request was incomplete. Refresh the page and try again.",
  [API_ERROR_CODES.IDEMPOTENCY_KEY_REUSED]: "That request was already sent with different details. Start it again.",
  [API_ERROR_CODES.INTEGRATED_PAYMENTS_NOT_READY]: "Card and mobile money payments aren't ready yet. Contact support.",
};

function pluralLimit(limitKey: string, count: number): string {
  const label = LIMIT_LABELS[limitKey];
  if (!label) return limitKey.replace(/_/g, " ");
  return count === 1 ? label.singular : label.plural;
}

export function describeLimitKey(limitKey: string): string {
  return pluralLimit(limitKey, 2);
}

export function planDisplayName(planCode: string, planName?: string | null): string {
  if (planName) return planName;
  return planCode ? `${planCode.charAt(0).toUpperCase()}${planCode.slice(1)}` : "current";
}

export function parsePlanLimitError(error: unknown): IPlanLimitError | null {
  if (getErrorStatus(error) !== PLAN_LIMIT_HTTP_STATUS || getErrorCode(error) !== API_ERROR_CODES.PLAN_LIMIT_REACHED) {
    return null;
  }
  const data = (error as { response?: { data?: Record<string, unknown> } }).response?.data ?? {};
  const { limit_key: limitKey, current, allowed, plan_code: planCode, message } = data;
  if (typeof limitKey !== "string" || typeof current !== "number" || typeof allowed !== "number") return null;
  return {
    limit_key: limitKey,
    current,
    allowed,
    plan_code: typeof planCode === "string" ? planCode : "",
    message: typeof message === "string" ? message : "",
  };
}

export function formatPlanLimitMessage(limit: IPlanLimitError, planName?: string | null): string {
  const plan = planDisplayName(limit.plan_code, planName);
  return `You have ${limit.current} of ${limit.allowed} ${describeLimitKey(limit.limit_key)} on the ${plan} plan.`;
}

export function planLimitTitle(limit: IPlanLimitError): string {
  const label = LIMIT_LABELS[limit.limit_key]?.plural ?? limit.limit_key.replace(/_/g, " ");
  return `You've reached your ${label} limit`;
}

export function describeSubscriptionError(error: unknown): string {
  const limit = parsePlanLimitError(error);
  if (limit) return formatPlanLimitMessage(limit);
  const code = getErrorCode(error);
  return (code && SUBSCRIPTION_ERROR_MESSAGES[code]) || describeRequestError(error);
}

export function invoiceStatusLabel(status: TInvoiceStatus | string): string {
  return INVOICE_STATUS_LABELS[status as TInvoiceStatus] ?? "Unknown";
}

export function invoiceStatusVariant(status: TInvoiceStatus | string): StatusVariant {
  return INVOICE_STATUS_VARIANTS[status as TInvoiceStatus] ?? "muted";
}

export function invoiceKindLabel(kind: TInvoiceKind | string): string {
  return INVOICE_KIND_LABELS[kind as TInvoiceKind] ?? "Invoice";
}

export function canPayInvoice(invoice: Pick<ISubscriptionInvoice, "payable" | "status">): boolean {
  return invoice.payable && (invoice.status === "open" || invoice.status === "failed");
}

export function invoiceTotalOf(invoice: Pick<ISubscriptionInvoice, "line_items">): number {
  return invoice.line_items.reduce((sum, line) => sum + line.amount_minor, 0);
}

export type TSubscriptionTone = "success" | "warning" | "destructive" | "muted";

export interface ISubscriptionSummary {
  label: string;
  tone: TSubscriptionTone;
}

export function summarizeSubscription(subscription: ICurrentSubscription): ISubscriptionSummary {
  if (subscription.status === "canceled") return { label: "Canceled", tone: "destructive" };
  if (subscription.status === "past_due") {
    return { label: subscription.is_grace_period_active ? "Past due, in grace period" : "Past due", tone: "destructive" };
  }
  if (subscription.cancel_at_period_end) return { label: "Cancels at period end", tone: "warning" };
  if (subscription.is_downgrade_pending) return { label: "Downgrade scheduled", tone: "warning" };
  return { label: "Active", tone: "success" };
}

export function describeBillingDates(
  subscription: ICurrentSubscription,
  formatDate: (value: string | null | undefined) => string,
): string | null {
  const end = subscription.current_period_end;
  if (subscription.status === "canceled") {
    return subscription.canceled_at ? `Canceled on ${formatDate(subscription.canceled_at)}.` : "This subscription has ended.";
  }
  if (subscription.status === "past_due") {
    return subscription.next_billing_attempt_at
      ? `Payment failed. We'll try again on ${formatDate(subscription.next_billing_attempt_at)}, or you can pay the open invoice now.`
      : "Payment failed. Pay the open invoice to restore your plan.";
  }
  if (subscription.cancel_at_period_end) {
    return end ? `Access continues until ${formatDate(end)}, then the plan ends.` : "The plan ends at the close of this period.";
  }
  if (subscription.is_downgrade_pending && subscription.downgrade_effective_at) {
    return `Your plan changes on ${formatDate(subscription.downgrade_effective_at)}.`;
  }
  return end ? `Renews on ${formatDate(end)}.` : null;
}

export function canResumeSubscription(subscription: ICurrentSubscription): boolean {
  return subscription.cancel_at_period_end === true && subscription.status !== "canceled";
}

export function canCancelSubscription(subscription: ICurrentSubscription): boolean {
  return subscription.status !== "canceled" && subscription.cancel_at_period_end !== true;
}

export function classifyChangePlanResponse(response: {
  httpStatus: number;
  code?: string;
  data: ISubscriptionChange | IPlanChangePaymentRequired;
}): TChangePlanResult {
  const { data } = response;
  const awaiting = response.code === API_ERROR_CODES.PAYMENT_REQUIRED || data.change_type === "payment_required";
  if (awaiting && "payment" in data && data.payment && data.invoice) {
    const { invoice, payment, ...subscription } = data;
    return { kind: "payment_required", message: data.message, subscription, invoice, payment };
  }
  return {
    kind: "changed",
    code: response.code ?? API_ERROR_CODES.PLAN_CHANGED,
    message: data.message,
    subscription: data,
  };
}

export function toPaymentDetails(input: {
  channel: TBillingChannel;
  phone: string;
  network: string;
}): IBillingPaymentDetails {
  if (input.channel === "card") return { channel: "card" };
  return {
    channel: "mobile_money",
    customer_phone: input.phone.trim(),
    mobile_money_network: toProviderNetwork(input.network),
  };
}

export function describeChangeOutcome(result: TChangePlanResult, planName: string): string {
  if (result.kind === "payment_required") return `Pay the ${planName} invoice to finish switching plans.`;
  if (result.message) return result.message;
  if (result.code === API_ERROR_CODES.DOWNGRADE_SCHEDULED) {
    return `Your plan will change to ${planName} at the end of this billing period.`;
  }
  return `You're now on the ${planName} plan.`;
}

export const BILLING_POLL_MS = 4000;
