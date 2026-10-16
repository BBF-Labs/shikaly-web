"use client";

import { MessageCircle, Printer, RefreshCw, X } from "lucide-react";
import { useId } from "react";

import type { IReceiptPrinter } from "@/lib";
import { cn } from "@/lib/utils";

export interface PrinterAlertProps {
  title: string;
  hint: string;
  /** Printers to try instead, the failed one included (shown with its state). */
  printers: IReceiptPrinter[];
  failedPrinterId: string;
  onRetry: () => void;
  onUsePrinter: (printerId: string) => void;
  onDigitalReceipt: () => void;
  onDismiss: () => void;
  className?: string;
}

const STATUS_LABELS: Record<IReceiptPrinter["status"], string> = {
  ready: "Ready",
  offline: "Not connected",
  paper_out: "Out of paper",
};

/**
 * §21.6: a printer problem never blocks or cancels the sale. This sits beside the receipt (not a
 * modal) and offers a retry, another printer, or a digital receipt instead.
 */
export function PrinterAlert({
  title,
  hint,
  printers,
  failedPrinterId,
  onRetry,
  onUsePrinter,
  onDigitalReceipt,
  onDismiss,
  className,
}: PrinterAlertProps) {
  const titleId = useId();
  const alternatives = printers.filter((printer) => printer.id !== failedPrinterId);

  return (
    <section
      role="alert"
      aria-labelledby={titleId}
      className={cn("flex flex-col gap-3 rounded-[1.5rem] bg-alert-soft p-4 text-alert-ink ring-1 ring-alert-ink/15 print:hidden", className)}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white">
          <Printer className="size-5" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p id={titleId} className="font-semibold">
            {title}
          </p>
          <p className="text-sm text-charcoal/80">{hint} The sale is saved; nothing was cancelled.</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss printer alert"
          className="pressable -mt-1 -mr-1 inline-flex size-12 shrink-0 items-center justify-center rounded-full outline-none hover:bg-white/60 focus-visible:ring-4 focus-visible:ring-alert-ink/20"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onRetry}
          className="pressable inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-charcoal px-4 text-sm font-semibold text-white outline-none hover:bg-charcoal/90 focus-visible:ring-4 focus-visible:ring-charcoal/25"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Retry
        </button>
        <button
          type="button"
          onClick={onDigitalReceipt}
          className="pressable inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-charcoal outline-none hover:bg-sand focus-visible:ring-4 focus-visible:ring-alert-ink/20"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          Send a digital receipt
        </button>
      </div>

      {alternatives.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold tracking-wide text-charcoal/70 uppercase">Or print somewhere else</p>
          <ul className="flex flex-col gap-1.5">
            {alternatives.map((printer) => (
              <li key={printer.id}>
                <button
                  type="button"
                  disabled={printer.status !== "ready"}
                  onClick={() => onUsePrinter(printer.id)}
                  className="pressable flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl bg-white px-4 py-2 text-left text-charcoal outline-none hover:bg-sand focus-visible:ring-4 focus-visible:ring-alert-ink/20 disabled:opacity-50"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold">{printer.name}</span>
                    <span className="truncate text-xs text-stone">{printer.detail}</span>
                  </span>
                  <span className="text-xs font-semibold text-forest">{STATUS_LABELS[printer.status]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
