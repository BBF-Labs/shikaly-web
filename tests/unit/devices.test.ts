import { expect, test } from "@playwright/test";

import {
  BROWSER_PRINTER_ID,
  COUNTER_PRINTER_ID,
  getChecklistTaskRoute,
  listPrinters,
  parsePrinterSimulation,
  printReceipt,
  ROUTES,
  type IReceiptPrinter,
} from "@/lib";

test.describe("hardware devices and receipt printers routing & helpers", () => {
  test("ROUTES.DEVICES is correctly defined and linked to connect_printer checklist task", () => {
    expect(ROUTES.DEVICES).toBe("/dashboard/devices");
    expect(ROUTES.DEVICE_PAIR).toBe("/dashboard/devices/pair");
    expect(getChecklistTaskRoute("connect_printer")).toBe(ROUTES.DEVICES);
  });

  test("listPrinters outputs expected default printer directory with counter status propagation", () => {
    const readyPrinters = listPrinters("ready");
    expect(readyPrinters).toHaveLength(3);

    const counter = readyPrinters.find((p) => p.id === COUNTER_PRINTER_ID);
    expect(counter).toBeDefined();
    expect(counter?.status).toBe("ready");
    expect(counter?.detail).toContain("80 mm");

    const browserPrinter = readyPrinters.find((p) => p.id === BROWSER_PRINTER_ID);
    expect(browserPrinter).toBeDefined();
    expect(browserPrinter?.status).toBe("ready");

    const offlinePrinters = listPrinters("offline");
    const offlineCounter = offlinePrinters.find((p) => p.id === COUNTER_PRINTER_ID);
    expect(offlineCounter?.status).toBe("offline");
  });

  test("parsePrinterSimulation normalizes simulation inputs correctly", () => {
    expect(parsePrinterSimulation("offline")).toBe("offline");
    expect(parsePrinterSimulation("disconnected")).toBe("offline");
    expect(parsePrinterSimulation("paper-out")).toBe("paper_out");
    expect(parsePrinterSimulation("paper_out")).toBe("paper_out");
    expect(parsePrinterSimulation("no_paper")).toBe("paper_out");
    expect(parsePrinterSimulation(null)).toBe("ready");
    expect(parsePrinterSimulation("")).toBe("ready");
    expect(parsePrinterSimulation("healthy")).toBe("ready");
  });

  test("printReceipt respects printer readiness across USB, Bluetooth and system profiles", () => {
    let printCalled = false;
    const testPrint = () => {
      printCalled = true;
    };

    const readyPrinter: IReceiptPrinter = {
      id: "test-usb",
      name: "USB 80mm",
      detail: "80 mm thermal",
      status: "ready",
    };

    const okResult = printReceipt(readyPrinter, testPrint);
    expect(okResult.ok).toBe(true);
    expect(printCalled).toBe(true);

    printCalled = false;
    const paperOutPrinter: IReceiptPrinter = {
      id: "test-bt",
      name: "BT 58mm",
      detail: "58 mm thermal",
      status: "paper_out",
    };

    const errResult = printReceipt(paperOutPrinter, testPrint);
    expect(errResult.ok).toBe(false);
    expect(printCalled).toBe(false);
    if (!errResult.ok) {
      expect(errResult.status).toBe("paper_out");
    }
  });
});
