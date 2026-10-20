import { expect, test } from "@playwright/test";

import type { IPayCheckout, IPayLink } from "@/interface";
import {
  availablePayChannels,
  buildPayAmountLines,
  classifyPayCheckout,
  describePayLookupError,
  describePayStatus,
  IDLE_PAY_FLOW,
  isSettledPayStatus,
  isValidPayLookup,
  normalizePhoneLast4,
  PAY_ENDPOINTS,
  PAY_LOOKUP_GENERIC_ERROR,
  PAY_LOOKUP_RATE_LIMIT_ERROR,
  payFlowReducer,
  payLinkRoute,
  resolvePayReturnTarget,
  resolvePayStatus,
  shouldPollPayStatus,
  UNAUTHENTICATED_ENDPOINTS,
} from "@/lib";

const link: IPayLink = {
  store_name: "Kofi Pharmacy",
  order_ref: "#SH-0481",
  amount_minor: 10000,
  fee_minor: 150,
  total_minor: 10150,
  currency: "GHS",
  fee_bearer: "customer",
  status: "open",
  expires_at: null,
  allowed_channels: ["mobile_money", "card"],
};

const checkout = (overrides: Partial<IPayCheckout>): IPayCheckout => ({
  mode: "inline",
  reference: "ref-1",
  status: "pending",
  expires_at: null,
  ...overrides,
});

test.describe("pay link amounts and channels", () => {
  test("shows the fee line only when the customer bears it", () => {
    expect(buildPayAmountLines(link).fee).not.toBeNull();
    expect(buildPayAmountLines(link).total).toContain("101.50");
    const merchant = buildPayAmountLines({ ...link, fee_bearer: "merchant" });
    expect(merchant.fee).toBeNull();
    expect(merchant.total).toContain("100.00");
  });

  test("keeps only known channels in a stable order", () => {
    expect(availablePayChannels(link)).toEqual(["card", "mobile_money"]);
    expect(availablePayChannels({ allowed_channels: [] })).toEqual([]);
  });
});

test.describe("pay status", () => {
  test("maps every status to copy and knows which are settled", () => {
    for (const status of ["open", "pending", "paid", "expired", "failed"] as const) {
      expect(describePayStatus(status).heading).not.toBe("");
    }
    expect(describePayStatus("failed", "Insufficient funds").message).toBe("Insufficient funds");
    expect(isSettledPayStatus("paid")).toBe(true);
    expect(isSettledPayStatus("pending")).toBe(false);
    expect(isSettledPayStatus("open")).toBe(false);
  });

  test("prefers the polled status over the loaded link", () => {
    expect(resolvePayStatus(link, undefined)).toBe("open");
    expect(resolvePayStatus(link, { status: "paid" })).toBe("paid");
    expect(resolvePayStatus(undefined, undefined)).toBeNull();
  });
});

test.describe("checkout mode handling", () => {
  test("inline uses the access code and keeps a safe fallback url", () => {
    const action = classifyPayCheckout(checkout({ access_code: "abc", authorization_url: "https://checkout.paystack.com/abc" }));
    expect(action).toMatchObject({ kind: "inline", accessCode: "abc", fallbackUrl: "https://checkout.paystack.com/abc" });
  });

  test("inline without a code falls back to redirect, and refuses an unsafe url", () => {
    expect(classifyPayCheckout(checkout({ authorization_url: "https://checkout.paystack.com/x" })).kind).toBe("redirect");
    expect(classifyPayCheckout(checkout({ authorization_url: "javascript:alert(1)" })).kind).toBe("invalid");
    expect(classifyPayCheckout(checkout({ mode: "redirect", authorization_url: "http://insecure.test" })).kind).toBe("invalid");
  });

  test("momo prompt carries the provider message, with a default", () => {
    const withPrompt = classifyPayCheckout(
      checkout({ mode: "momo_prompt", momo_prompt: { provider: "paystack", network: "mtn", message: "Dial *170#" } }),
    );
    expect(withPrompt).toMatchObject({ kind: "momo_prompt", prompt: { message: "Dial *170#" } });
    const bare = classifyPayCheckout(checkout({ mode: "momo_prompt" }));
    expect(bare.kind === "momo_prompt" && bare.prompt.message.length > 0).toBe(true);
  });
});

test.describe("pay flow and polling", () => {
  test("walks submit, checkout and popup success", () => {
    const submitting = payFlowReducer(IDLE_PAY_FLOW, { type: "submit" });
    expect(submitting.phase).toBe("submitting");
    const popup = payFlowReducer(submitting, {
      type: "checkout",
      action: { kind: "inline", accessCode: "abc", fallbackUrl: null, reference: "r" },
    });
    expect(popup.phase).toBe("popup");
    expect(payFlowReducer(popup, { type: "popup_paid" }).phase).toBe("confirming");
    expect(payFlowReducer(popup, { type: "reset" }).phase).toBe("idle");
  });

  test("ignores a checkout result when nothing was submitted and resets on failure", () => {
    expect(payFlowReducer(IDLE_PAY_FLOW, { type: "checkout", action: { kind: "invalid" } }).phase).toBe("idle");
    expect(payFlowReducer({ phase: "submitting" }, { type: "failed" }).phase).toBe("idle");
    expect(payFlowReducer({ phase: "submitting" }, { type: "checkout", action: { kind: "invalid" } }).phase).toBe("idle");
  });

  test("polls only while a payment is awaiting confirmation and stops once settled", () => {
    expect(shouldPollPayStatus(IDLE_PAY_FLOW, "open")).toBe(false);
    expect(shouldPollPayStatus(IDLE_PAY_FLOW, "pending")).toBe(true);
    expect(shouldPollPayStatus({ phase: "confirming" }, "open")).toBe(true);
    expect(shouldPollPayStatus({ phase: "momo", prompt: { provider: "", network: "", message: "m" } }, "open")).toBe(true);
    expect(shouldPollPayStatus({ phase: "confirming" }, "paid")).toBe(false);
    expect(shouldPollPayStatus({ phase: "confirming" }, "expired")).toBe(false);
  });
});

test.describe("return target and lookup", () => {
  test("only returns to a safe, public, same-origin path", () => {
    expect(resolvePayReturnTarget(null)).toBe("/");
    expect(resolvePayReturnTarget("https://evil.test")).toBe("/");
    expect(resolvePayReturnTarget("//evil.test")).toBe("/");
    expect(resolvePayReturnTarget("/dashboard/settings")).toBe("/");
    expect(resolvePayReturnTarget("/login")).toBe("/");
    expect(resolvePayReturnTarget("/pricing")).toBe("/pricing");
  });

  test("validates lookup input and keeps errors generic", () => {
    expect(isValidPayLookup({ storeCode: "kofi-01", orderNumber: "#1042", phoneDigits: "4567" })).toBe(true);
    expect(isValidPayLookup({ storeCode: "", orderNumber: "1042", phoneDigits: "4567" })).toBe(false);
    expect(isValidPayLookup({ storeCode: "KOFI", orderNumber: "1042", phoneDigits: "45" })).toBe(false);
    expect(normalizePhoneLast4("024 123 4567")).toBe("4567");
    const response = (status: number) => ({ response: { status, data: { message: "Order 1042 not found" } } });
    expect(describePayLookupError(response(404))).toBe(PAY_LOOKUP_GENERIC_ERROR);
    expect(describePayLookupError(response(422))).toBe(PAY_LOOKUP_GENERIC_ERROR);
    expect(describePayLookupError(response(429))).toBe(PAY_LOOKUP_RATE_LIMIT_ERROR);
  });

  test("builds the pay route and treats pay endpoints as public", () => {
    expect(payLinkRoute("abc 1")).toBe("/pay/abc%201");
    expect(PAY_ENDPOINTS.checkout("tok")).toBe("/v1/pay/links/tok/checkout");
    expect(UNAUTHENTICATED_ENDPOINTS.some((endpoint) => PAY_ENDPOINTS.status("tok").includes(endpoint))).toBe(true);
    expect(UNAUTHENTICATED_ENDPOINTS.some((endpoint) => PAY_ENDPOINTS.lookup.includes(endpoint))).toBe(true);
  });
});
