import { expect, test } from "@playwright/test";

import type { ICurrentSubscription, ISubscriptionChange, ISubscriptionInvoice, IPosPendingPayment } from "@/interface";
import {
  canCancelSubscription,
  canPayInvoice,
  canResumeSubscription,
  classifyChangePlanResponse,
  describeBillingDates,
  describeChangeOutcome,
  describeSubscriptionError,
  formatPlanLimitMessage,
  invoiceStatusLabel,
  invoiceStatusVariant,
  invoiceTotalOf,
  parsePlanLimitError,
  planLimitTitle,
  summarizeSubscription,
  toPaymentDetails,
} from "@/lib";

function apiError(status: number, data: Record<string, unknown>) {
  return { response: { status, data } };
}

const subscription: ICurrentSubscription = {
  id: "sub-1",
  business_id: "biz-1",
  plan_code: "growth",
  status: "active",
  current_period_end: "2026-11-01T00:00:00Z",
  branches_limit: 3,
  devices_limit: 5,
  grace_period_days: 14,
  is_grace_period_active: false,
  features: [],
};

const payment: IPosPendingPayment = {
  transaction_id: "txn-1",
  reference: "REF-1",
  status: "pending",
  authorization_url: "https://checkout.example/abc",
  momo_prompt: null,
  amount_minor: 9500,
  currency: "GHS",
  failure_reason: null,
  expires_at: null,
};

const invoice = {
  id: "inv-1",
  number: "SH-INV-0001",
  status: "open",
  payable: true,
  line_items: [
    { description: "Growth plan", amount_minor: 9500 },
    { description: "Credit for unused Starter time", amount_minor: -1500 },
  ],
} as ISubscriptionInvoice;

test.describe("plan limit errors", () => {
  const limitBody = {
    code: "PLAN_LIMIT_REACHED",
    message: "Your free plan allows 1 branches.",
    limit_key: "branches",
    current: 1,
    allowed: 1,
    plan_code: "free",
  };

  test("parses a 402 PLAN_LIMIT_REACHED", () => {
    expect(parsePlanLimitError(apiError(402, limitBody))).toEqual({
      limit_key: "branches",
      current: 1,
      allowed: 1,
      plan_code: "free",
      message: "Your free plan allows 1 branches.",
    });
  });

  test("ignores other statuses, codes and malformed bodies", () => {
    expect(parsePlanLimitError(apiError(409, limitBody))).toBeNull();
    expect(parsePlanLimitError(apiError(402, { ...limitBody, code: "OTHER" }))).toBeNull();
    expect(parsePlanLimitError(apiError(402, { code: "PLAN_LIMIT_REACHED" }))).toBeNull();
    expect(parsePlanLimitError(new Error("boom"))).toBeNull();
  });

  test("formats the upgrade prompt copy", () => {
    const limit = parsePlanLimitError(apiError(402, { ...limitBody, current: 3, allowed: 3, limit_key: "staff" }))!;
    expect(formatPlanLimitMessage(limit, "Starter")).toBe("You have 3 of 3 staff seats on the Starter plan.");
    expect(formatPlanLimitMessage(limit)).toBe("You have 3 of 3 staff seats on the Free plan.");
    expect(planLimitTitle(limit)).toBe("You've reached your staff seats limit");
  });

  test("labels every limit key", () => {
    const base = { current: 2, allowed: 2, plan_code: "free", message: "" };
    expect(formatPlanLimitMessage({ ...base, limit_key: "devices" })).toContain("2 tills");
    expect(formatPlanLimitMessage({ ...base, limit_key: "locations" })).toContain("storage locations");
    expect(formatPlanLimitMessage({ ...base, limit_key: "branches" })).toContain("2 branches");
  });
});

test.describe("describeSubscriptionError", () => {
  test("maps known codes to clear copy", () => {
    expect(describeSubscriptionError(apiError(409, { code: "SUBSCRIPTION_NOT_CANCELABLE" }))).toContain("can't be cancelled");
    expect(describeSubscriptionError(apiError(409, { code: "INVOICE_NOT_PAYABLE" }))).toContain("can't be paid");
    expect(describeSubscriptionError(apiError(404, { code: "INVOICE_NOT_FOUND" }))).toContain("couldn't find");
    expect(describeSubscriptionError(apiError(422, { code: "PLAN_PRICE_UNAVAILABLE" }))).toContain("no price");
    expect(describeSubscriptionError(apiError(409, { code: "INVALID_SUBSCRIPTION_TRANSITION" }))).toContain("isn't possible");
    expect(describeSubscriptionError(apiError(422, { code: "PLAN_NOT_AVAILABLE" }))).toContain("isn't available");
    expect(describeSubscriptionError(apiError(400, { code: "IDEMPOTENCY_KEY_REQUIRED" }))).toContain("Refresh");
  });

  test("describes a plan limit and falls back to the backend message", () => {
    const limit = apiError(402, { code: "PLAN_LIMIT_REACHED", limit_key: "devices", current: 2, allowed: 2, plan_code: "free" });
    expect(describeSubscriptionError(limit)).toBe("You have 2 of 2 tills on the Free plan.");
    expect(describeSubscriptionError(apiError(422, { code: "SOMETHING_ELSE", message: "Nope" }))).toBe("Nope");
  });
});

test.describe("invoices", () => {
  test("labels and tones every status", () => {
    expect(invoiceStatusLabel("open")).toBe("Awaiting payment");
    expect(invoiceStatusLabel("failed")).toBe("Payment failed");
    expect(invoiceStatusLabel("paid")).toBe("Paid");
    expect(invoiceStatusLabel("weird")).toBe("Unknown");
    expect(invoiceStatusVariant("paid")).toBe("success");
    expect(invoiceStatusVariant("failed")).toBe("destructive");
    expect(invoiceStatusVariant("open")).toBe("warning");
    expect(invoiceStatusVariant("void")).toBe("muted");
  });

  test("only open or failed payable invoices can be paid", () => {
    expect(canPayInvoice(invoice)).toBe(true);
    expect(canPayInvoice({ ...invoice, status: "failed" })).toBe(true);
    expect(canPayInvoice({ ...invoice, status: "paid" })).toBe(false);
    expect(canPayInvoice({ ...invoice, payable: false })).toBe(false);
  });

  test("totals line items including credits", () => {
    expect(invoiceTotalOf(invoice)).toBe(8000);
  });
});

test.describe("subscription state", () => {
  test("summarizes the lifecycle", () => {
    expect(summarizeSubscription(subscription)).toEqual({ label: "Active", tone: "success" });
    expect(summarizeSubscription({ ...subscription, status: "past_due" }).tone).toBe("destructive");
    expect(summarizeSubscription({ ...subscription, status: "past_due", is_grace_period_active: true }).label).toContain("grace");
    expect(summarizeSubscription({ ...subscription, cancel_at_period_end: true }).label).toBe("Cancels at period end");
    expect(summarizeSubscription({ ...subscription, is_downgrade_pending: true }).label).toBe("Downgrade scheduled");
    expect(summarizeSubscription({ ...subscription, status: "canceled" }).label).toBe("Canceled");
  });

  test("describes billing dates", () => {
    const fmt = (value: string | null | undefined) => `<${value}>`;
    expect(describeBillingDates(subscription, fmt)).toBe("Renews on <2026-11-01T00:00:00Z>.");
    expect(describeBillingDates({ ...subscription, cancel_at_period_end: true }, fmt)).toContain("Access continues until");
    expect(
      describeBillingDates({ ...subscription, status: "past_due", next_billing_attempt_at: "2026-10-25" }, fmt),
    ).toContain("<2026-10-25>");
    expect(describeBillingDates({ ...subscription, current_period_end: null }, fmt)).toBeNull();
  });

  test("gates cancel and resume", () => {
    expect(canCancelSubscription(subscription)).toBe(true);
    expect(canResumeSubscription(subscription)).toBe(false);
    const scheduled = { ...subscription, cancel_at_period_end: true };
    expect(canCancelSubscription(scheduled)).toBe(false);
    expect(canResumeSubscription(scheduled)).toBe(true);
    expect(canCancelSubscription({ ...subscription, status: "canceled" })).toBe(false);
  });
});

test.describe("change plan responses", () => {
  const change = { ...subscription, change_type: "upgraded", message: "Plan upgraded." } as ISubscriptionChange;

  test("a 202 PAYMENT_REQUIRED carries the invoice and payment", () => {
    const result = classifyChangePlanResponse({
      httpStatus: 202,
      code: "PAYMENT_REQUIRED",
      data: { ...change, change_type: "payment_required", invoice, payment } as never,
    });
    expect(result.kind).toBe("payment_required");
    if (result.kind === "payment_required") {
      expect(result.invoice.number).toBe("SH-INV-0001");
      expect(result.payment.reference).toBe("REF-1");
      expect(result.subscription.plan_code).toBe("growth");
    }
  });

  test("other outcomes are plain changes", () => {
    const result = classifyChangePlanResponse({ httpStatus: 200, code: "DOWNGRADE_SCHEDULED", data: change });
    expect(result).toMatchObject({ kind: "changed", code: "DOWNGRADE_SCHEDULED" });
  });

  test("describes the outcome", () => {
    const changed = classifyChangePlanResponse({ httpStatus: 200, code: "PLAN_CHANGED", data: change });
    expect(describeChangeOutcome(changed, "Growth")).toBe("Plan upgraded.");
    expect(describeChangeOutcome({ ...changed, message: "" } as never, "Growth")).toBe("You're now on the Growth plan.");
    expect(
      describeChangeOutcome({ kind: "changed", code: "DOWNGRADE_SCHEDULED", message: "", subscription }, "Starter"),
    ).toContain("end of this billing period");
  });
});

test("builds payment details for card and mobile money", () => {
  expect(toPaymentDetails({ channel: "card", phone: "", network: "mtn" })).toEqual({ channel: "card" });
  expect(toPaymentDetails({ channel: "mobile_money", phone: " 0241234567 ", network: "telecel" })).toEqual({
    channel: "mobile_money",
    customer_phone: "0241234567",
    mobile_money_network: "VOD",
  });
});
