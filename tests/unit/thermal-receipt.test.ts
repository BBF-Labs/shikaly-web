import { expect, test } from "@playwright/test";

import { thermalCss, thermalPrintableWidthMm } from "@/components/documents/thermal-styles";
import type { IPosSale } from "@/interface";
import { saleToThermalReceipt } from "@/lib";

const format = { formatAmount: (minor: number) => (minor / 100).toFixed(2), currency: "GH₵" };

const sale = {
  id: "0b6f2f7e-1111-4c1e-9d1a-000000000001",
  order_number: "ORD-1",
  receipt_id: "r1",
  receipt_number: "REC-2026-8841",
  receipt_url: null,
  status: "completed",
  business_name: "Accra Retail Mart Ltd",
  branch_name: "Osu Oxford Street Store",
  cashier_name: "Abena Serwaa",
  lines: [
    {
      id: "l1",
      product_id: "p1",
      variant_id: "v1",
      display_name: "Basmati Rice 5kg",
      sku: "RIC-BAS-5K",
      quantity: 1,
      unit_price_minor: 6500,
      discount_minor: 0,
      total_minor: 6500,
      refunded_qty: 0,
    },
  ],
  subtotal_minor: 6500,
  discount_minor: 500,
  tax_minor: 0,
  total_minor: 6000,
  paid_minor: 7000,
  change_minor: 1000,
  payments: [{ method: "cash", amount_minor: 7000, tendered_minor: 7000 }],
  created_at: "2026-10-11T14:35:00Z",
} as unknown as IPosSale;

test.describe("thermal receipt (shikaly-docs/pages/thermal-receipt-spec.md)", () => {
  test("content sits on the printable width: 72 mm on 80 mm paper, 48 mm on 58 mm", () => {
    expect(thermalPrintableWidthMm(80)).toBe(72);
    expect(thermalPrintableWidthMm(58)).toBe(48);
    expect(thermalCss(80)).toContain("width:72mm");
    expect(thermalCss(58)).toContain("width:48mm");
  });

  test("no text is set under 10px and totals are at least 14px", () => {
    for (const width of [80, 58] as const) {
      const sizes = [...thermalCss(width).matchAll(/font-size:(\d+)px/g)].map((match) => Number(match[1]));
      expect(Math.min(...sizes)).toBeGreaterThanOrEqual(10);
      const grand = thermalCss(width).match(/tr\.grand td \{ font-size:(\d+)px/);
      expect(Number(grand?.[1])).toBeGreaterThanOrEqual(14);
    }
  });

  test("the offline replica carries the header block, SKU, discount and cash change like the backend", () => {
    const data = saleToThermalReceipt(
      sale,
      format,
      { address: "Ridge, Accra", phone: "+233 24 123 4567", tin: "C0012345678" },
      { address: "Plot 18, Independence Avenue", phone: "+233 20 889 0011", receiptFooter: "Akwaaba!" },
    );

    expect(data.business).toMatchObject({ name: "Accra Retail Mart Ltd", tin: "C0012345678", receipt_footer: "Akwaaba!" });
    expect(data.branch).toEqual({
      name: "Osu Oxford Street Store",
      address: "Plot 18, Independence Avenue",
      phone: "+233 20 889 0011",
    });
    expect(data.lines[0]).toMatchObject({ sku: "RIC-BAS-5K", qty: 1, unit: "65.00" });
    expect(data.totals).toEqual({ subtotal: "65.00", discount: "5.00", total: "60.00" });
    expect(data.payment).toMatchObject({ method: "cash", method_label: "Cash", tendered: "70.00", change_due: "10.00" });
  });
});
