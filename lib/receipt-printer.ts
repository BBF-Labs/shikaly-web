/**
 * The receipt printer behind the till. Real ESC/POS over Web Bluetooth/WebUSB comes later; for now
 * every printer prints through the browser's print dialog (80 mm print CSS), and the counter
 * printer's health can be simulated with `?printer=offline` or `?printer=paper-out` so the §21.6
 * "printer disconnect / paper-out" alert can be demoed and tested.
 */

export type TPrinterStatus = "ready" | "offline" | "paper_out";

export interface IReceiptPrinter {
  id: string;
  name: string;
  /** Where it is, shown under the name. */
  detail: string;
  status: TPrinterStatus;
}

export type TPrintResult = { ok: true; printerId: string } | { ok: false; printerId: string; status: Exclude<TPrinterStatus, "ready"> };

export const COUNTER_PRINTER_ID = "counter-thermal";
export const BROWSER_PRINTER_ID = "browser-dialog";

/** Reads the `?printer=` demo switch. Anything unrecognised means a healthy printer. */
export function parsePrinterSimulation(value: string | null | undefined): TPrinterStatus {
  const normalized = (value ?? "").trim().toLowerCase().replace(/[-\s]/g, "_");
  if (normalized === "offline" || normalized === "disconnected") return "offline";
  if (normalized === "paper_out" || normalized === "paperout" || normalized === "no_paper") return "paper_out";
  return "ready";
}

/** The printers this till knows about, the counter printer first. */
export function listPrinters(counterStatus: TPrinterStatus): IReceiptPrinter[] {
  return [
    { id: COUNTER_PRINTER_ID, name: "Counter printer", detail: "80 mm thermal · USB", status: counterStatus },
    { id: "back-office", name: "Back office printer", detail: "80 mm thermal · Bluetooth", status: "ready" },
    { id: BROWSER_PRINTER_ID, name: "This device's printer", detail: "Browser print dialog", status: "ready" },
  ];
}

/** What the cashier is told when a printer can't print. */
export function describePrinterProblem(status: Exclude<TPrinterStatus, "ready">): { title: string; hint: string } {
  return status === "offline"
    ? { title: "The receipt printer isn't connected", hint: "Check its cable or Bluetooth and power, then retry." }
    : { title: "The receipt printer is out of paper", hint: "Load a new 80 mm roll, then retry." };
}

/**
 * Prints on `printer`: a printer that isn't ready fails without printing; a ready one hands off to
 * `print` (the browser's `window.print`). The sale is never touched either way.
 */
export function printReceipt(printer: IReceiptPrinter, print: () => void): TPrintResult {
  if (printer.status !== "ready") return { ok: false, printerId: printer.id, status: printer.status };
  print();
  return { ok: true, printerId: printer.id };
}

/** Triggers a browser file download for a generated receipt PDF blob. */
export function downloadReceiptBlob(blob: Blob, filename = "receipt.pdf"): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function openReceiptBlob(blob: Blob): void {
  if (typeof window === "undefined" || typeof window.open !== "function") return;
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/** Prints a PDF blob (the backend's receipt) straight away through a hidden frame, at the PDF's own page size. */
export function printPdfBlob(blob: Blob): Promise<void> {
  if (typeof window === "undefined" || typeof document === "undefined") return Promise.resolve();

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";

    const cleanup = () => {
      frame.remove();
      URL.revokeObjectURL(url);
    };

    frame.onload = () => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
        resolve();
      } catch (error) {
        reject(error);
      } finally {
        window.setTimeout(cleanup, 60_000);
      }
    };
    frame.onerror = () => {
      cleanup();
      reject(new Error("The receipt could not be opened for printing."));
    };

    frame.src = url;
    document.body.appendChild(frame);
  });
}
