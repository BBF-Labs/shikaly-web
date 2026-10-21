import type {
  IPosPayment,
  IPosPendingPayment,
  IPosSale,
  TPosCancelPaymentResult,
  TPosCheckoutResult,
  TPosPaymentMethod,
  TPosProviderNetwork,
} from "@/interface";

import { API_ERROR_CODES } from "./constants";
import { describeRequestError, getErrorCode } from "./errors";

const AWAITING_HTTP_STATUS = 202;

const PROVIDER_METHODS: readonly TPosPaymentMethod[] = ["card", "paystack_card", "paystack_mobile_money"];

const MOMO_PROMPT_METHOD: TPosPaymentMethod = "paystack_mobile_money";

const PROVIDER_NETWORKS: Record<string, TPosProviderNetwork> = {
  mtn: "MTN",
  telecel: "VOD",
  vod: "VOD",
  vodafone: "VOD",
  at: "AIR",
  air: "AIR",
  airteltigo: "AIR",
};

export const MOMO_NETWORK_OPTIONS = [
  { value: "mtn", label: "MTN MoMo" },
  { value: "telecel", label: "Telecel Cash" },
  { value: "at", label: "AT Money" },
] as const;

const MIN_WALLET_DIGITS = 9;
const MAX_WALLET_DIGITS = 13;

export interface IPosCheckoutResponse {
  httpStatus: number;
  code?: string;
  data: IPosSale;
}

export type TProviderTenderBlock = "offline" | "manual_only" | null;

export interface ITenderOptions {
  providerEnabled: boolean;
  blockedBy: TProviderTenderBlock;
}

export function isProviderMethod(method: TPosPaymentMethod): boolean {
  return PROVIDER_METHODS.includes(method);
}

export function isMomoPromptMethod(method: TPosPaymentMethod): boolean {
  return method === MOMO_PROMPT_METHOD;
}

export function hasProviderTender(payments: readonly IPosPayment[]): boolean {
  return payments.some((payment) => isProviderMethod(payment.method));
}

export function canQueueOffline(payments: readonly IPosPayment[]): boolean {
  return !hasProviderTender(payments);
}

export function decideTenderOptions({
  collectionMode,
  online,
}: {
  collectionMode: "manual_only" | "integrated" | null | undefined;
  online: boolean;
}): ITenderOptions {
  if (!online) return { providerEnabled: false, blockedBy: "offline" };
  if (collectionMode !== "integrated") return { providerEnabled: false, blockedBy: "manual_only" };
  return { providerEnabled: true, blockedBy: null };
}

export function describeTenderBlock(blockedBy: TProviderTenderBlock): string | null {
  if (blockedBy === "offline") {
    return "Card and MoMo prompts need a connection. Cash and manual MoMo still work offline.";
  }
  if (blockedBy === "manual_only") {
    return "Card and MoMo prompts are off for this business. The owner can turn them on in payout settings.";
  }
  return null;
}

export function toProviderNetwork(network: string | null | undefined): TPosProviderNetwork {
  return PROVIDER_NETWORKS[(network ?? "").toLowerCase()] ?? "MTN";
}

export function normalizeWalletNumber(input: string): string {
  const trimmed = input.trim();
  const plus = trimmed.startsWith("+") ? "+" : "";
  return `${plus}${trimmed.replace(/\D/g, "")}`;
}

export function isValidWalletNumber(input: string): boolean {
  const digits = normalizeWalletNumber(input).replace(/\D/g, "");
  return digits.length >= MIN_WALLET_DIGITS && digits.length <= MAX_WALLET_DIGITS;
}

export function classifyCheckoutResponse(response: IPosCheckoutResponse): TPosCheckoutResult {
  const awaiting =
    response.httpStatus === AWAITING_HTTP_STATUS || response.code === API_ERROR_CODES.ORDER_AWAITING_PAYMENT;
  if (awaiting && response.data.payment) {
    return { kind: "awaiting", order: response.data, payment: response.data.payment };
  }
  if (awaiting) {
    return { kind: "link", order: response.data };
  }
  return { kind: "completed", sale: response.data };
}

export function classifyCancelResponse(response: { code?: string; data: IPosSale }): TPosCancelPaymentResult {
  if (response.code === API_ERROR_CODES.ORDER_COMPLETED || response.data.status === "completed") {
    return { kind: "completed", sale: response.data };
  }
  return { kind: "cancelled", order: response.data };
}

export function isAwaitingPayment(order: Pick<IPosSale, "status"> | undefined | null): boolean {
  return order?.status === "awaiting_payment";
}

export function orderIdOf(order: Pick<IPosSale, "id" | "order_id">): string {
  return order.order_id ?? order.id;
}

export function pendingPaymentLegs(order: IPosSale): { recorded: IPosPayment[]; pending: IPosPayment[] } {
  const recorded = order.payments.filter((payment) => payment.status !== "pending");
  const pending = order.payments.filter((payment) => payment.status === "pending");
  return { recorded, pending };
}

export function describePaymentMethod(method: TPosPaymentMethod): string {
  switch (method) {
    case "cash":
      return "Cash";
    case "momo":
    case "mobile_money_manual":
      return "MoMo (manual)";
    case "paystack_mobile_money":
      return "MoMo prompt";
    default:
      return "Card";
  }
}

export function describePendingInstruction(payment: IPosPendingPayment, walletNumber?: string | null): string {
  if (payment.momo_prompt) {
    const network = payment.momo_prompt.network;
    const wallet = walletNumber ? ` ${walletNumber}` : "";
    return `Approve the prompt on ${network}${wallet}`;
  }
  if (payment.authorization_url) {
    return "Complete the payment on the card page that opened. Reopen it if it was blocked.";
  }
  return "Waiting for the customer to pay.";
}

const PAYMENT_ERROR_MESSAGES: Record<string, string> = {
  [API_ERROR_CODES.PAYMENT_METHOD_NOT_ALLOWED]:
    "Card and MoMo prompts aren't turned on for this business. Take cash or manual MoMo instead.",
  [API_ERROR_CODES.INTEGRATED_PAYMENTS_NOT_READY]:
    "Card and MoMo prompts aren't ready yet. The owner needs to finish payout verification.",
  [API_ERROR_CODES.PAYMENT_MISMATCH]: "The payments don't add up to the sale total. Review the tenders and try again.",
  [API_ERROR_CODES.PAYMENT_AMOUNT_MISMATCH]:
    "The amount the provider confirmed doesn't match this sale. Ask a manager to review it.",
  [API_ERROR_CODES.INSUFFICIENT_STOCK]: "One of the items is out of stock. Adjust the cart and try again.",
  [API_ERROR_CODES.PAYMENT_PENDING]:
    "A card or MoMo payment is still waiting. Let it finish or cancel it, then try again.",
  [API_ERROR_CODES.IDEMPOTENCY_KEY_REUSED]:
    "This sale was already submitted with different details. Start the payment again.",
};

export function describePaymentError(code: string | undefined, fallback: string): string {
  return (code && PAYMENT_ERROR_MESSAGES[code]) || fallback;
}

export function isIntegratedNotReady(code: string | undefined): boolean {
  return (
    code === API_ERROR_CODES.INTEGRATED_PAYMENTS_NOT_READY || code === API_ERROR_CODES.PAYMENT_METHOD_NOT_ALLOWED
  );
}

export function describePosError(error: unknown): string {
  return describePaymentError(getErrorCode(error), describeRequestError(error));
}

export function openAuthorizationPage(url: string): boolean {
  if (!/^https:\/\//i.test(url)) return false;
  return window.open(url, "_blank", "noopener,noreferrer") !== null;
}
