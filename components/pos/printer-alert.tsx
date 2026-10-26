"use client";

import { MessageCircle, Printer, RefreshCw, X } from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/ui/button";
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
      className={cn("flex flex-col gap-3 rounded-[1rem] bg-alert-soft p-4 text-alert-ink ring-1 ring-alert-ink/15 print:hidden", className)}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-[1rem] bg-card">
          <Printer className="size-5" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p id={titleId} className="font-semibold">
            {title}
          </p>
          <p className="text-sm text-(--lp-ink)/80">{hint} The sale is saved; nothing was cancelled.</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onDismiss}
          aria-label="Dismiss printer alert"
          className="-mt-1 -mr-1 size-10 rounded-full text-alert-ink hover:bg-white/60"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="dark"
          size="lg"
          className="flex-1"
          onClick={onRetry}
          icon={<RefreshCw className="size-4" aria-hidden="true" />}
        >
          Retry
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="flex-1"
          onClick={onDigitalReceipt}
          icon={<MessageCircle className="size-4" aria-hidden="true" />}
        >
          Send a digital receipt
        </Button>
      </div>

      {alternatives.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold tracking-wide text-(--lp-ink)/70 uppercase">Or print somewhere else</p>
          <ul className="flex flex-col gap-1.5">
            {alternatives.map((printer) => (
              <li key={printer.id}>
                <Button
                  type="button"
                  variant="outline"
                  disabled={printer.status !== "ready"}
                  onClick={() => onUsePrinter(printer.id)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 rounded-[1rem] bg-card px-4 py-2 text-left font-normal text-(--lp-ink)"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold">{printer.name}</span>
                    <span className="truncate text-xs text-(--lp-muted)">{printer.detail}</span>
                  </span>
                  <span className="text-xs font-semibold text-(--lp-ink)">{STATUS_LABELS[printer.status]}</span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
