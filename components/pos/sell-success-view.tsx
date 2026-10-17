"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, CloudOff, FileDown, Printer, ShoppingCart } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import type { IPosSale } from "@/interface";
import { EASINGS } from "@/lib";
import { formatGHS } from "@/lib/utils";

import { ReceiptPreview } from "./receipt-preview";
import { SellKbd } from "./sell-shortcut-bar";

const MS_PER_SECOND = 1000;

export interface SellSuccessViewProps {
  sale: IPosSale;
  /** Rung up offline and queued. */
  pendingSync: boolean;
  /** How long the checkout took, from Pay to recorded. */
  durationMs: number | null;
  onPrint: () => void;
  onDownloadPdf?: () => void;
  isDownloadingPdf?: boolean;
  onNewSale: () => void;
  /** The printer alert, when the last print failed. */
  printerAlert?: React.ReactNode;
  /** The digital receipt panel. */
  sharePanel: React.ReactNode;
}

export function SellSuccessView({
  sale,
  pendingSync,
  durationMs,
  onPrint,
  onDownloadPdf,
  isDownloadingPdf = false,
  onNewSale,
  printerAlert,
  sharePanel,
}: SellSuccessViewProps) {
  const reduceMotion = useReducedMotion();
  const newSaleRef = useRef<HTMLButtonElement>(null);
  const cash = sale.payments.find((payment) => payment.method === "cash");

  useEffect(() => {
    newSaleRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "p" || event.key === "P") {
        event.preventDefault();
        onPrint();
      } else if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        onNewSale();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onPrint, onNewSale]);

  return (
    <div className="grid min-h-0 flex-1 gap-3.5 p-3 sm:p-4 lg:grid-cols-[1.1fr_1fr_0.9fr] lg:overflow-hidden overflow-y-auto">
      {/* COLUMN 1: Payment Success & Actions */}
      <div className="flex flex-col gap-3">
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, transform: "translateY(12px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)" }}
          transition={{ duration: 0.35, ease: EASINGS.easeOut }}
          aria-live="polite"
          className="flex flex-col gap-3.5 rounded-[1.5rem] bg-forest p-4 sm:p-5 text-white print:hidden"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="size-8 text-mint shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight truncate">
                {pendingSync ? "Saved on this till" : "Paid"} · {formatGHS(sale.total_minor)}
              </h2>
              <p className="text-xs text-forest-muted">
                Receipt {sale.receipt_number}
                {durationMs !== null && !pendingSync && ` · done in ${(durationMs / MS_PER_SECOND).toFixed(1)} s`}
              </p>
            </div>
          </div>

          {pendingSync && (
            <p className="flex items-center gap-2 rounded-xl bg-forest-raised px-3 py-2 text-xs">
              <CloudOff className="size-3.5 shrink-0" aria-hidden="true" />
              You&apos;re offline. The sale is queued and syncs automatically.
            </p>
          )}

          {cash && (
            <dl className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-forest-raised px-3 py-2.5">
                <dt className="text-[11px] text-forest-muted">Cash received</dt>
                <dd className="font-display text-lg sm:text-xl font-extrabold tracking-tight tabular-nums">
                  {formatGHS(cash.tendered_minor ?? cash.amount_minor)}
                </dd>
              </div>
              <div className="rounded-xl bg-mint px-3 py-2.5 text-mint-ink">
                <dt className="text-[11px]">Change due</dt>
                <dd className="font-display text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums">
                  {formatGHS(sale.change_minor)}
                </dd>
              </div>
            </dl>
          )}

          <div className="flex flex-col gap-2 pt-1 sm:flex-row">
            <Button
              ref={newSaleRef}
              type="button"
              variant="accent"
              size="default"
              onClick={onNewSale}
              aria-keyshortcuts="N"
              className="h-11 sm:h-12 flex-1 rounded-[12px] text-sm sm:text-base font-bold"
              icon={<ShoppingCart className="size-4.5" aria-hidden="true" />}
            >
              New sale
              <SellKbd className="hidden bg-white/20 text-white ring-white/30 lg:inline-flex">N</SellKbd>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={onPrint}
              aria-keyshortcuts="P"
              className="h-11 sm:h-12 flex-1 rounded-[12px] text-sm sm:text-base font-bold"
              icon={<Printer className="size-4.5" aria-hidden="true" />}
            >
              Print receipt
              <SellKbd className="hidden lg:inline-flex">P</SellKbd>
            </Button>
            {onDownloadPdf && (
              <Button
                type="button"
                variant="outline"
                size="default"
                onClick={onDownloadPdf}
                disabled={isDownloadingPdf}
                className="h-11 sm:h-12 rounded-[12px] px-3.5 text-sm sm:text-base font-bold"
                icon={<FileDown className="size-4.5" aria-hidden="true" />}
              >
                {isDownloadingPdf ? "PDF…" : "PDF"}
              </Button>
            )}
          </div>
        </motion.section>

        {printerAlert}
      </div>

      {/* COLUMN 2: Digital Share Panel */}
      <div className="flex flex-col gap-3">
        {sharePanel}
      </div>

      {/* COLUMN 3: Live 80mm Receipt Preview */}
      <div className="flex flex-col items-center gap-1.5 lg:overflow-y-auto lg:max-h-[calc(100vh-8.5rem)]">
        <p className="text-[11px] font-semibold tracking-wide text-stone uppercase print:hidden">
          Receipt preview · 80 mm
        </p>
        <ReceiptPreview sale={sale} pendingSync={pendingSync} />
      </div>
    </div>
  );
}
