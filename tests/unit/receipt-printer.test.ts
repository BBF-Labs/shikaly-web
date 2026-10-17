import { expect, test } from "@playwright/test";

import {
  downloadReceiptBlob,
  openReceiptBlob,
  printReceipt,
  type IReceiptPrinter,
} from "@/lib/receipt-printer";

test.describe("receipt printer & pdf helpers", () => {
  const readyPrinter: IReceiptPrinter = {
    id: "counter",
    name: "Ember Counter",
    status: "ready",
    detail: "Counter 1",
  };

  const offlinePrinter: IReceiptPrinter = {
    id: "backup",
    name: "Thermal Backup",
    status: "offline",
    detail: "Stockroom",
  };

  test("printReceipt prints when printer status is ready", () => {
    let printed = false;
    const result = printReceipt(readyPrinter, () => {
      printed = true;
    });

    expect(result.ok).toBe(true);
    expect(result.printerId).toBe("counter");
    expect(printed).toBe(true);
  });

  test("printReceipt rejects when printer status is not ready", () => {
    let printed = false;
    const result = printReceipt(offlinePrinter, () => {
      printed = true;
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe("offline");
    }
    expect(printed).toBe(false);
  });

  test("downloadReceiptBlob and openReceiptBlob do not crash in SSR / headless environment", () => {
    const dummyBlob = new Blob(["%PDF-1.4 test"], { type: "application/pdf" });

    // Should not throw even if window DOM elements are partially polyfilled
    expect(() => downloadReceiptBlob(dummyBlob, "test.pdf")).not.toThrow();
    expect(() => openReceiptBlob(dummyBlob)).not.toThrow();
  });
});
