import { expect, test } from "@playwright/test";

import type { IPosPendingPayment, IPosSale } from "@/interface";
import {
  canQueueOffline,
  classifyCancelResponse,
  classifyCheckoutResponse,
  decideTenderOptions,
  describePaymentError,
  describePendingInstruction,
  describeTenderBlock,
  formatCountdown,
  hasExpired,
  hasProviderTender,
  IDLE_PENDING_PAYMENT,
  isIntegratedNotReady,
  isValidWalletNumber,
  normalizeWalletNumber,
  pendingPaymentReducer,
  secondsUntil,
  shouldPollOrder,
  toCheckoutPayload,
  toProviderNetwork,
  type TPendingPaymentState,
} from "@/lib";

const payment: IPosPendingPayment = {
  transaction_id: "txn-1",
  reference: "SH-REF-1",
  status: "pending",
  authorization_url: null,
  momo_prompt: { provider: "paystack", network: "MTN", message: "Dial *170#" },
  amount_minor: 5000,
  currency: "GHS",
  failure_reason: null,
  expires_at: "2026-10-20T10:05:00.000Z",
};

function order(overrides: Partial<IPosSale> = {}): IPosSale {
  return {
    id: "ord-1",
    order_id: "ord-1",
    order_number: "SH-0481",
    receipt_id: "",
    receipt_number: "",
    receipt_url: null,
    status: "awaiting_payment",
    business_name: "Shop",
    branch_name: "Main",
    cashier_name: "Ama",
    lines: [],
    subtotal_minor: 5000,
    discount_minor: 0,
    tax_minor: 0,
    total_minor: 5000,
    paid_minor: 0,
    change_minor: 0,
    payments: [],
    created_at: "2026-10-20T10:00:00.000Z",
    payment,
    ...overrides,
  };
}

test.describe("classifyCheckoutResponse", () => {
  test("a 202 with a payment is an awaiting order", () => {
    const result = classifyCheckoutResponse({ httpStatus: 202, code: "ORDER_AWAITING_PAYMENT", data: order() });
    expect(result.kind).toBe("awaiting");
    if (result.kind === "awaiting") expect(result.payment.transaction_id).toBe("txn-1");
  });

  test("the code alone marks it awaiting", () => {
    expect(classifyCheckoutResponse({ httpStatus: 200, code: "ORDER_AWAITING_PAYMENT", data: order() }).kind).toBe("awaiting");
  });

  test("a 201 is a completed sale", () => {
    const sale = order({ status: "completed", payment: null });
    expect(classifyCheckoutResponse({ httpStatus: 201, code: "ORDER_COMPLETED", data: sale })).toEqual({ kind: "completed", sale });
  });

  test("a 202 without a payment never opens the waiting screen", () => {
    expect(classifyCheckoutResponse({ httpStatus: 202, data: order({ payment: null }) }).kind).toBe("completed");
  });
});

test.describe("classifyCancelResponse", () => {
  test("a paid order finishes the sale", () => {
    expect(classifyCancelResponse({ code: "ORDER_COMPLETED", data: order({ status: "completed" }) }).kind).toBe("completed");
  });

  test("a cancelled payment voids the order", () => {
    expect(classifyCancelResponse({ code: "PAYMENT_CANCELLED", data: order({ status: "voided" }) }).kind).toBe("cancelled");
  });
});

test.describe("pendingPaymentReducer", () => {
  const waiting = pendingPaymentReducer(IDLE_PENDING_PAYMENT, { type: "begin", order: order(), payment });

  test("begin starts waiting", () => {
    expect(waiting.phase).toBe("waiting");
  });

  test("a completed order completes the sale", () => {
    const next = pendingPaymentReducer(waiting, { type: "synced", order: order({ status: "completed", payment: { ...payment, status: "succeeded" } }) });
    expect(next.phase).toBe("completed");
  });

  test("a failed payment keeps the reason", () => {
    const next = pendingPaymentReducer(waiting, {
      type: "synced",
      order: order({ status: "voided", payment: { ...payment, status: "failed", failure_reason: "Insufficient funds" } }),
    });
    expect(next).toMatchObject({ phase: "failed", reason: "Insufficient funds" });
  });

  test("a voided order with no failure is a cancel", () => {
    expect(pendingPaymentReducer(waiting, { type: "synced", order: order({ status: "voided" }) }).phase).toBe("cancelled");
  });

  test("a still-pending sync stays waiting with the fresh payment", () => {
    const next = pendingPaymentReducer(waiting, { type: "synced", order: order({ payment: { ...payment, expires_at: "2026-10-20T10:06:00.000Z" } }) });
    expect(next).toMatchObject({ phase: "waiting", payment: { expires_at: "2026-10-20T10:06:00.000Z" } });
  });

  test("a succeeded payment on a not-yet-completed order does not complete the sale", () => {
    const next = pendingPaymentReducer(waiting, { type: "synced", order: order({ payment: { ...payment, status: "succeeded" } }) });
    expect(next.phase).toBe("waiting");
  });

  test("expiry only applies while waiting, and a late success still wins", () => {
    const expired = pendingPaymentReducer(waiting, { type: "expired" });
    expect(expired.phase).toBe("expired");
    expect(pendingPaymentReducer(IDLE_PENDING_PAYMENT, { type: "expired" }).phase).toBe("idle");
    const completed = pendingPaymentReducer(expired, { type: "synced", order: order({ status: "completed" }) });
    expect(completed.phase).toBe("completed");
  });

  test("terminal states ignore late syncs", () => {
    const failed: TPendingPaymentState = { phase: "failed", order: order(), reason: null };
    expect(pendingPaymentReducer(failed, { type: "synced", order: order() })).toBe(failed);
  });

  test("reset returns to idle", () => {
    expect(pendingPaymentReducer(waiting, { type: "reset" })).toBe(IDLE_PENDING_PAYMENT);
  });
});

test.describe("shouldPollOrder", () => {
  test("polls only while awaiting and the socket is down", () => {
    expect(shouldPollOrder({ phase: "waiting", socketConnected: false })).toBe(true);
    expect(shouldPollOrder({ phase: "expired", socketConnected: false })).toBe(true);
    expect(shouldPollOrder({ phase: "waiting", socketConnected: true })).toBe(false);
    expect(shouldPollOrder({ phase: "failed", socketConnected: false })).toBe(false);
    expect(shouldPollOrder({ phase: "idle", socketConnected: false })).toBe(false);
  });
});

test.describe("countdown", () => {
  const now = Date.parse("2026-10-20T10:00:00.000Z");

  test("formats minutes and seconds", () => {
    expect(formatCountdown(0)).toBe("00:00");
    expect(formatCountdown(65)).toBe("01:05");
    expect(formatCountdown(600)).toBe("10:00");
    expect(formatCountdown(-4)).toBe("00:00");
  });

  test("counts seconds up to the expiry and never below zero", () => {
    expect(secondsUntil("2026-10-20T10:05:00.000Z", now)).toBe(300);
    expect(secondsUntil("2026-10-20T09:59:00.000Z", now)).toBe(0);
    expect(secondsUntil(null, now)).toBe(0);
    expect(secondsUntil("not a date", now)).toBe(0);
  });

  test("expires only after a short grace for clock drift", () => {
    expect(hasExpired("2026-10-20T10:00:00.000Z", now)).toBe(false);
    expect(hasExpired("2026-10-20T10:00:00.000Z", now + 3000)).toBe(true);
    expect(hasExpired(null, now)).toBe(false);
  });
});

test.describe("error messages", () => {
  test("known codes map to human copy", () => {
    expect(describePaymentError("PAYMENT_PENDING", "x")).toContain("still waiting");
    expect(describePaymentError("INTEGRATED_PAYMENTS_NOT_READY", "x")).toContain("payout verification");
    expect(describePaymentError("PAYMENT_METHOD_NOT_ALLOWED", "x")).toContain("aren't turned on");
    expect(describePaymentError("INSUFFICIENT_STOCK", "x")).toContain("out of stock");
  });

  test("unknown codes fall back", () => {
    expect(describePaymentError("SOMETHING_ELSE", "fallback")).toBe("fallback");
    expect(describePaymentError(undefined, "fallback")).toBe("fallback");
  });

  test("readiness codes trigger the payouts hint", () => {
    expect(isIntegratedNotReady("INTEGRATED_PAYMENTS_NOT_READY")).toBe(true);
    expect(isIntegratedNotReady("PAYMENT_MISMATCH")).toBe(false);
  });
});

test.describe("tender gating", () => {
  test("offline disables card and MoMo prompts with a message", () => {
    const options = decideTenderOptions({ collectionMode: "integrated", online: false });
    expect(options).toEqual({ providerEnabled: false, blockedBy: "offline" });
    expect(describeTenderBlock(options.blockedBy)).toContain("Cash and manual MoMo still work offline");
  });

  test("manual_only and unknown modes disable provider tenders", () => {
    expect(decideTenderOptions({ collectionMode: "manual_only", online: true }).blockedBy).toBe("manual_only");
    expect(decideTenderOptions({ collectionMode: undefined, online: true }).providerEnabled).toBe(false);
  });

  test("integrated and online enables them", () => {
    expect(decideTenderOptions({ collectionMode: "integrated", online: true })).toEqual({ providerEnabled: true, blockedBy: null });
  });

  test("provider tenders are never queued offline", () => {
    expect(canQueueOffline([{ method: "cash", amount_minor: 100 }])).toBe(true);
    expect(canQueueOffline([{ method: "momo", amount_minor: 100 }])).toBe(true);
    expect(canQueueOffline([{ method: "cash", amount_minor: 50 }, { method: "card", amount_minor: 50 }])).toBe(false);
    expect(hasProviderTender([{ method: "paystack_mobile_money", amount_minor: 1 }])).toBe(true);
  });
});

test.describe("provider tender details", () => {
  test("maps MoMo networks to provider codes", () => {
    expect(toProviderNetwork("mtn")).toBe("MTN");
    expect(toProviderNetwork("telecel")).toBe("VOD");
    expect(toProviderNetwork("at")).toBe("AIR");
  });

  test("validates and normalises the wallet number", () => {
    expect(isValidWalletNumber("024 123 4567")).toBe(true);
    expect(isValidWalletNumber("+233 24 123 4567")).toBe(true);
    expect(isValidWalletNumber("0241")).toBe(false);
    expect(normalizeWalletNumber(" 024-123-4567 ")).toBe("0241234567");
    expect(normalizeWalletNumber("+233 24 123 4567")).toBe("+233241234567");
  });

  test("the checkout payload carries wallet, network and email for a MoMo prompt", () => {
    const body = toCheckoutPayload(
      {
        shift_id: null,
        payments: [
          { method: "cash", amount_minor: 1000 },
          { method: "paystack_mobile_money", amount_minor: 4000, wallet_number: "0241234567", network: "MTN", email: "a@b.co" },
        ],
      },
      "op-1",
    );
    expect(body.payments?.[0]).not.toHaveProperty("wallet_number");
    expect(body.payments?.[1]).toMatchObject({
      method: "paystack_mobile_money",
      wallet_number: "0241234567",
      network: "MTN",
      email: "a@b.co",
    });
  });

  test("the waiting instruction names the network and wallet", () => {
    expect(describePendingInstruction(payment, "0241234567")).toBe("Approve the prompt on MTN 0241234567");
    expect(describePendingInstruction({ ...payment, momo_prompt: null, authorization_url: "https://pay.example/x" })).toContain("card page");
  });
});
