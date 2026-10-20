import type { IPayCheckout, IPayLink, IPayMomoPrompt, TPayChannel, TPayLinkStatus } from "@/interface";

import { getSafeRedirectUrl } from "./auth-redirect";
import { ROUTES } from "./constants";
import { describeRequestError, getErrorStatus } from "./errors";
import { formatMoney } from "./money";

export const PAY_ROUTE = "/pay";
export const PAY_STATUS_POLL_MS = 3000;
export const PAY_RETURN_PARAM = "return";
export const DEFAULT_PAY_RETURN_TARGET = ROUTES.LANDING;

const PRIVATE_RETURN_PREFIXES = ["/dashboard", "/admin", "/pos", "/portal", "/pay"];
const STORE_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]{0,31}$/;
const PHONE_LAST4_PATTERN = /^\d{4}$/;
const DEFAULT_MOMO_MESSAGE = "Approve the payment prompt on your phone to finish.";

export function payLinkRoute(token: string): string {
  return `${PAY_ROUTE}/${encodeURIComponent(token)}`;
}

export function isSettledPayStatus(status: TPayLinkStatus): boolean {
  return status === "paid" || status === "failed" || status === "expired";
}

export interface IPayStatusCopy {
  heading: string;
  message: string;
  tone: "neutral" | "pending" | "success" | "warning" | "danger";
}

export function describePayStatus(status: TPayLinkStatus, failureReason?: string | null): IPayStatusCopy {
  switch (status) {
    case "paid":
      return { heading: "Payment received", message: "Thank you. The store has been notified.", tone: "success" };
    case "pending":
      return {
        heading: "Confirming your payment",
        message: "We are waiting for your provider to confirm. This page updates on its own.",
        tone: "pending",
      };
    case "expired":
      return {
        heading: "This payment link has expired",
        message: "Ask the store for a new link, or look your order up again.",
        tone: "warning",
      };
    case "failed":
      return {
        heading: "Payment did not go through",
        message: failureReason || "The payment was declined. No money was taken. Ask the store for a new link to try again.",
        tone: "danger",
      };
    default:
      return { heading: "Ready to pay", message: "Choose how you would like to pay.", tone: "neutral" };
  }
}

export function resolvePayStatus(link: Pick<IPayLink, "status"> | undefined, polled: { status: TPayLinkStatus } | undefined): TPayLinkStatus | null {
  return polled?.status ?? link?.status ?? null;
}

export interface IPayAmountLines {
  amount: string;
  fee: string | null;
  total: string;
}

export function buildPayAmountLines(link: IPayLink): IPayAmountLines {
  const showFee = link.fee_bearer === "customer" && link.fee_minor > 0;
  return {
    amount: formatMoney(link.amount_minor, link.currency),
    fee: showFee ? formatMoney(link.fee_minor, link.currency) : null,
    total: formatMoney(showFee ? link.total_minor : link.amount_minor, link.currency),
  };
}

export function availablePayChannels(link: Pick<IPayLink, "allowed_channels">): TPayChannel[] {
  const known: TPayChannel[] = ["card", "mobile_money"];
  return known.filter((channel) => link.allowed_channels?.includes(channel));
}

export type TPayCheckoutAction =
  | { kind: "inline"; accessCode: string; fallbackUrl: string | null; reference: string }
  | { kind: "redirect"; url: string; reference: string }
  | { kind: "momo_prompt"; prompt: IPayMomoPrompt; reference: string }
  | { kind: "invalid" };

export function isSecureUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

export function classifyPayCheckout(checkout: IPayCheckout): TPayCheckoutAction {
  const url = isSecureUrl(checkout.authorization_url) ? checkout.authorization_url : null;
  if (checkout.mode === "inline") {
    if (checkout.access_code) {
      return { kind: "inline", accessCode: checkout.access_code, fallbackUrl: url, reference: checkout.reference };
    }
    return url ? { kind: "redirect", url, reference: checkout.reference } : { kind: "invalid" };
  }
  if (checkout.mode === "redirect") {
    return url ? { kind: "redirect", url, reference: checkout.reference } : { kind: "invalid" };
  }
  if (checkout.mode === "momo_prompt") {
    const prompt = checkout.momo_prompt ?? { provider: "", network: "", message: DEFAULT_MOMO_MESSAGE };
    return { kind: "momo_prompt", prompt: { ...prompt, message: prompt.message || DEFAULT_MOMO_MESSAGE }, reference: checkout.reference };
  }
  return { kind: "invalid" };
}

export type TPayFlowState =
  | { phase: "idle" }
  | { phase: "submitting" }
  | { phase: "popup"; action: Extract<TPayCheckoutAction, { kind: "inline" }> }
  | { phase: "momo"; prompt: IPayMomoPrompt }
  | { phase: "confirming" }
  | { phase: "redirecting" };

export type TPayFlowEvent =
  | { type: "submit" }
  | { type: "checkout"; action: TPayCheckoutAction }
  | { type: "popup_paid" }
  | { type: "failed" }
  | { type: "reset" };

export const IDLE_PAY_FLOW: TPayFlowState = { phase: "idle" };

export function payFlowReducer(state: TPayFlowState, event: TPayFlowEvent): TPayFlowState {
  switch (event.type) {
    case "submit":
      return state.phase === "idle" ? { phase: "submitting" } : state;
    case "checkout":
      if (state.phase !== "submitting") return state;
      if (event.action.kind === "inline") return { phase: "popup", action: event.action };
      if (event.action.kind === "momo_prompt") return { phase: "momo", prompt: event.action.prompt };
      if (event.action.kind === "redirect") return { phase: "redirecting" };
      return IDLE_PAY_FLOW;
    case "popup_paid":
      return state.phase === "popup" ? { phase: "confirming" } : state;
    case "failed":
    case "reset":
      return IDLE_PAY_FLOW;
  }
}

export function isAwaitingPayConfirmation(flow: TPayFlowState): boolean {
  return flow.phase === "popup" || flow.phase === "momo" || flow.phase === "confirming";
}

export function shouldPollPayStatus(flow: TPayFlowState, linkStatus: TPayLinkStatus | undefined): boolean {
  if (linkStatus && isSettledPayStatus(linkStatus)) return false;
  return linkStatus === "pending" || isAwaitingPayConfirmation(flow);
}

export function resolvePayReturnTarget(target?: string | null): string {
  const safe = getSafeRedirectUrl(target);
  if (!safe) return DEFAULT_PAY_RETURN_TARGET;
  const pathname = safe.split(/[?#]/)[0] ?? "";
  const isPrivate = PRIVATE_RETURN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  return isPrivate ? DEFAULT_PAY_RETURN_TARGET : safe;
}

export function payReturnLabel(target: string): string {
  return target.split(/[?#]/)[0] === ROUTES.LANDING ? "the Shikaly home page" : "the store";
}

export function normalizeStoreCode(input: string): string {
  return input.trim().toUpperCase();
}

export function normalizeOrderNumber(input: string): string {
  return input.trim().replace(/^#/, "");
}

export function normalizePhoneLast4(input: string): string {
  return input.replace(/\D/g, "").slice(-4);
}

export interface IPayLookupInput {
  storeCode: string;
  orderNumber: string;
  phoneDigits: string;
}

export function isValidPayLookup(input: IPayLookupInput): boolean {
  return (
    STORE_CODE_PATTERN.test(normalizeStoreCode(input.storeCode)) &&
    normalizeOrderNumber(input.orderNumber).length > 0 &&
    PHONE_LAST4_PATTERN.test(input.phoneDigits)
  );
}

export const PAY_LOOKUP_GENERIC_ERROR = "We could not find a payment link with those details. Check them and try again.";
export const PAY_LOOKUP_RATE_LIMIT_ERROR = "Too many attempts. Please wait a minute before trying again.";

export function describePayLookupError(error: unknown): string {
  const status = getErrorStatus(error);
  if (status === 429) return PAY_LOOKUP_RATE_LIMIT_ERROR;
  if (status === undefined) return describeRequestError(error);
  return PAY_LOOKUP_GENERIC_ERROR;
}

export function describePayCheckoutError(error: unknown): string {
  if (getErrorStatus(error) === 429) return "Too many attempts. Please wait a minute before trying again.";
  return describeRequestError(error);
}
