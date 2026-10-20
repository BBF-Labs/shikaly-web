import { expect, test } from "@playwright/test";

import type {
  IPosPendingPayment,
  ISubscriptionInvoice,
  ISubscriptionPlan,
} from "@/interface";
import {
  billingPaymentReducer,
  buildPaymentCallbackUrl,
  findInvoice,
  getPaystackAccessCode,
  IDLE_BILLING_PAYMENT,
  isAwaitingBillingPayment,
  isPaidUpgrade,
  isPlanDowngrade,
  paymentDestinationLabel,
  resolvePaymentDestination,
  type TBillingPaymentState,
} from "@/lib";

const invoice = {
  id: "inv-1",
  number: "SH-INV-0001",
  status: "open",
  failure_reason: null,
} as ISubscriptionInvoice;
const payment = { transaction_id: "t", reference: "r" } as IPosPendingPayment;
const waiting: TBillingPaymentState = {
  phase: "waiting",
  invoice,
  payment,
  walletNumber: null,
};

test.describe("billing payment reducer", () => {
  test("opens a review and starts a payment", () => {
    const review = billingPaymentReducer(IDLE_BILLING_PAYMENT, {
      type: "open",
      target: { kind: "invoice", invoice },
    });
    expect(review.phase).toBe("review");
    expect(
      billingPaymentReducer(review, {
        type: "started",
        invoice,
        payment,
        walletNumber: "024",
      }).phase,
    ).toBe("waiting");
  });

  test("settles from the invoice status", () => {
    expect(
      billingPaymentReducer(waiting, {
        type: "synced",
        invoice: { ...invoice, status: "paid" },
      }).phase,
    ).toBe("paid");
    const failed = billingPaymentReducer(waiting, {
      type: "synced",
      invoice: { ...invoice, status: "failed", failure_reason: "Declined" },
    });
    expect(failed).toMatchObject({ phase: "failed", reason: "Declined" });
    expect(billingPaymentReducer(waiting, { type: "synced", invoice })).toBe(
      waiting,
    );
  });

  test("an expired window still settles when the provider reports paid", () => {
    const expired = billingPaymentReducer(waiting, { type: "expired" });
    expect(expired.phase).toBe("expired");
    expect(isAwaitingBillingPayment(expired)).toBe(true);
    expect(
      billingPaymentReducer(expired, {
        type: "synced",
        invoice: { ...invoice, status: "paid" },
      }).phase,
    ).toBe("paid");
  });

  test("ignores syncs when nothing is pending and retries as an invoice payment", () => {
    expect(
      billingPaymentReducer(IDLE_BILLING_PAYMENT, { type: "synced", invoice }),
    ).toBe(IDLE_BILLING_PAYMENT);
    const failed: TBillingPaymentState = {
      phase: "failed",
      invoice,
      reason: null,
    };
    expect(billingPaymentReducer(failed, { type: "retry" })).toMatchObject({
      phase: "review",
      target: { kind: "invoice" },
    });
    expect(billingPaymentReducer(waiting, { type: "retry" })).toBe(waiting);
    expect(billingPaymentReducer(waiting, { type: "close" })).toBe(
      IDLE_BILLING_PAYMENT,
    );
  });
});

test("finds an invoice by id", () => {
  expect(findInvoice([invoice], "inv-1")).toBe(invoice);
  expect(findInvoice([invoice], "x")).toBeNull();
  expect(findInvoice(undefined, "inv-1")).toBeNull();
  expect(findInvoice([invoice], null)).toBeNull();
});

test("tells a paid upgrade from a downgrade", () => {
  const starter = { code: "starter", tier_rank: 1 };
  const growth = { code: "growth", tier_rank: 2 };
  expect(
    isPaidUpgrade({ target: growth, current: starter, priceMinor: 9500 }),
  ).toBe(true);
  expect(
    isPaidUpgrade({ target: starter, current: growth, priceMinor: 4500 }),
  ).toBe(false);
  expect(
    isPaidUpgrade({ target: growth, current: growth, priceMinor: 9500 }),
  ).toBe(false);
  expect(
    isPaidUpgrade({ target: growth, current: starter, priceMinor: 0 }),
  ).toBe(false);
  expect(
    isPaidUpgrade({ target: growth, current: undefined, priceMinor: 9500 }),
  ).toBe(true);
  expect(
    isPlanDowngrade(starter as ISubscriptionPlan, growth as ISubscriptionPlan),
  ).toBe(true);
  expect(
    isPlanDowngrade(growth as ISubscriptionPlan, starter as ISubscriptionPlan),
  ).toBe(false);
});

test.describe("payment callback", () => {
  test("derives the Paystack access code and ignores simulated or foreign urls", () => {
    expect(getPaystackAccessCode("https://checkout.paystack.com/abc123")).toBe(
      "abc123",
    );
    expect(
      getPaystackAccessCode("https://checkout.paystack.com/simulated-x1"),
    ).toBeNull();
    expect(getPaystackAccessCode("https://evil.example/abc123")).toBeNull();
    expect(getPaystackAccessCode(null)).toBeNull();
  });

  test("only redirects to safe internal paths", () => {
    expect(resolvePaymentDestination("/pos")).toBe("/pos");
    expect(resolvePaymentDestination("//evil.example")).toBe(
      "/dashboard/settings#plans",
    );
    expect(resolvePaymentDestination(null)).toBe("/dashboard/settings#plans");
    expect(paymentDestinationLabel("/dashboard/settings#plans")).toBe(
      "Billing",
    );
    expect(resolvePaymentDestination(null, "/")).toBe("/");
    expect(paymentDestinationLabel("/pay/abc")).toBe("the payment page");
    expect(buildPaymentCallbackUrl({ invoiceId: "i1", reference: "r1" })).toBe(
      "/payment/callback?invoice=i1&reference=r1",
    );
  });
});
