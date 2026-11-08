import { expect, test } from "@playwright/test";

import type { IDailySalesReportItem } from "@/interface";
import { summarizeDailySales } from "@/lib";

const item = (overrides: Partial<IDailySalesReportItem>): IDailySalesReportItem => ({
  date: "2026-09-23",
  sales_count: 0,
  gross_sales_minor: 0,
  discount_minor: 0,
  net_sales_minor: 0,
  tax_minor: 0,
  cash_minor: 0,
  momo_minor: 0,
  card_minor: 0,
  ...overrides,
});

test.describe("summarizeDailySales", () => {
  test("is empty without a response", () => {
    expect(summarizeDailySales(undefined)).toEqual({ salesMinor: 0, orders: 0, cashMinor: 0, momoMinor: 0 });
  });

  test("sums every day in the range, not just the last", () => {
    const totals = summarizeDailySales([
      item({ gross_sales_minor: 1000, sales_count: 2, cash_minor: 600, momo_minor: 400 }),
      item({ gross_sales_minor: 500, sales_count: 1, cash_minor: 500 }),
    ]);
    expect(totals).toEqual({ salesMinor: 1500, orders: 3, cashMinor: 1100, momoMinor: 400 });
  });

  test("prefers the response totals when present", () => {
    const totals = summarizeDailySales({
      currency: "GHS",
      total_orders: 7,
      total_sales_minor: 9000,
      avg_basket_minor: 1285,
      cash_minor: 5000,
      momo_minor: 3000,
      card_minor: 1000,
      payment_methods: [],
      branch_sales: [],
      data: [item({ gross_sales_minor: 1 })],
    });
    expect(totals).toEqual({ salesMinor: 9000, orders: 7, cashMinor: 5000, momoMinor: 3000 });
  });
});
