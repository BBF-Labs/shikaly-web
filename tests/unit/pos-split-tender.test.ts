import { expect, test } from "@playwright/test";
import type { IPosPayment } from "@/interface";
import { calculateSplitTenderTotals, normalizePaymentMethod } from "@/lib";

test.describe("normalizePaymentMethod", () => {
  test("maps frontend payment aliases to backend enum values", () => {
    expect(normalizePaymentMethod("momo")).toBe("mobile_money_manual");
    expect(normalizePaymentMethod("card")).toBe("paystack_card");
    expect(normalizePaymentMethod("cash")).toBe("cash");
    expect(normalizePaymentMethod("mobile_money_manual")).toBe("mobile_money_manual");
    expect(normalizePaymentMethod("paystack_card")).toBe("paystack_card");
    expect(normalizePaymentMethod("paystack_mobile_money")).toBe("paystack_mobile_money");
  });
});

test.describe("calculateSplitTenderTotals", () => {
  test("returns full remaining when no payments are added", () => {
    const totals = calculateSplitTenderTotals([], 10000);
    expect(totals.paidMinor).toBe(0);
    expect(totals.remainingMinor).toBe(10000);
    expect(totals.totalTenderedMinor).toBe(0);
    expect(totals.changeDue).toBe(0);
    expect(totals.isFullyPaid).toBe(false);
  });

  test("calculates partial split payment correctly", () => {
    const payments: IPosPayment[] = [
      {
        method: "momo",
        amount_minor: 4000,
        momo_network: "mtn",
        reference: "MTN-12345",
      },
    ];
    const totals = calculateSplitTenderTotals(payments, 10000);
    expect(totals.paidMinor).toBe(4000);
    expect(totals.remainingMinor).toBe(6000);
    expect(totals.totalTenderedMinor).toBe(4000);
    expect(totals.changeDue).toBe(0);
    expect(totals.isFullyPaid).toBe(false);
  });

  test("calculates exact split multi-tender payment covering order", () => {
    const payments: IPosPayment[] = [
      {
        method: "momo",
        amount_minor: 4000,
        momo_network: "mtn",
        reference: "MTN-12345",
      },
      {
        method: "cash",
        amount_minor: 6000,
        tendered_minor: 6000,
      },
    ];
    const totals = calculateSplitTenderTotals(payments, 10000);
    expect(totals.paidMinor).toBe(10000);
    expect(totals.remainingMinor).toBe(0);
    expect(totals.totalTenderedMinor).toBe(10000);
    expect(totals.changeDue).toBe(0);
    expect(totals.isFullyPaid).toBe(true);
  });

  test("calculates split multi-tender with excess cash change due", () => {
    const payments: IPosPayment[] = [
      {
        method: "momo",
        amount_minor: 2500,
        momo_network: "telecel",
        reference: "TEL-9988",
      },
      {
        method: "cash",
        amount_minor: 1500,
        tendered_minor: 5000,
      },
    ];
    const totals = calculateSplitTenderTotals(payments, 4000);
    expect(totals.paidMinor).toBe(4000);
    expect(totals.remainingMinor).toBe(0);
    expect(totals.totalTenderedMinor).toBe(7500);
    expect(totals.changeDue).toBe(3500);
    expect(totals.isFullyPaid).toBe(true);
  });

  test("handles three-way split payment across card, MoMo, and cash", () => {
    const payments: IPosPayment[] = [
      { method: "card", amount_minor: 5000 },
      { method: "momo", amount_minor: 3000, reference: "REF-1" },
      { method: "cash", amount_minor: 2000, tendered_minor: 2000 },
    ];
    const totals = calculateSplitTenderTotals(payments, 10000);
    expect(totals.paidMinor).toBe(10000);
    expect(totals.remainingMinor).toBe(0);
    expect(totals.isFullyPaid).toBe(true);
    expect(totals.changeDue).toBe(0);
  });
});
