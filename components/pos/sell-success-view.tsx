"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  CloudOff,
  FileDown,
  Printer,
  ShoppingCart,
} from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import type { IPosSale } from "@/interface";
import { EASINGS } from "@/lib";
import { cn } from "@/lib/utils";

import { ReceiptPreview } from "./receipt-preview";
import { SellKbd } from "./sell-shortcut-bar";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { useConfetti } from "@/hooks/use-confetti";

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
  const { format: formatPrice } = useBusinessCurrency();
  const reduceMotion = useReducedMotion();
  const newSaleRef = useRef<HTMLButtonElement>(null);
  useConfetti(!pendingSync);
  const cash = sale.payments.find((payment) => payment.method === "cash");

  useEffect(() => {
    newSaleRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
        return;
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
    <div
      className={cn(
        "grid min-h-0 flex-1 gap-3 p-3 sm:gap-4 sm:p-4",
        "md:grid-cols-[minmax(0,1fr)_22rem] lg:grid-cols-[minmax(0,1fr)_25rem] xl:grid-cols-[minmax(0,1fr)_27rem]",
        "overflow-hidden",
      )}
    >
      {/* LEFT COLUMN: Success Summary & Digital Sharing */}
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-0.5">
        <motion.section
          initial={
            reduceMotion ? false : { opacity: 0, transform: "translateY(12px)" }
          }
          animate={{ opacity: 1, transform: "translateY(0px)" }}
          transition={{ duration: 0.35, ease: EASINGS.easeOut }}
          aria-live="polite"
          className="flex flex-col gap-5 rounded-[1.75rem] bg-forest p-6 sm:p-8 text-white border-[1.5px] border-ink shadow-[3px_3px_0_var(--ink)] print:hidden"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-ink/20 bg-mint px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-mint-ink">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              {pendingSync ? "Saved on this till" : "Paid"}
            </span>
            <span className="rounded-full bg-forest-raised px-3 py-1 font-mono text-xs font-semibold text-forest-muted">
              {sale.receipt_number}
            </span>
            {durationMs !== null && !pendingSync && (
              <span className="text-xs text-forest-muted">
                done in {(durationMs / MS_PER_SECOND).toFixed(1)} s
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest-muted">
              Total
            </p>
            <h2 className="mt-0.5 truncate font-display text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
              {formatPrice(sale.total_minor)}
            </h2>
          </div>

          {pendingSync && (
            <p className="flex items-center gap-2.5 rounded-[12px] bg-forest-raised px-4 py-3 text-sm border border-white/10">
              <CloudOff className="size-4 shrink-0" aria-hidden="true" />
              You&apos;re offline. The sale is queued and syncs automatically
              when connection returns.
            </p>
          )}

          {cash && (
            <dl className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="rounded-[12px] bg-forest-raised p-4 sm:p-5 border border-white/10">
                <dt className="text-xs font-semibold uppercase tracking-wider text-forest-muted">
                  Cash received
                </dt>
                <dd className="block min-w-0 max-w-full truncate mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums">
                  {formatPrice(cash.tendered_minor ?? cash.amount_minor)}
                </dd>
              </div>
              <div className="rounded-[12px] bg-mint p-4 sm:p-5 text-mint-ink border border-mint-ink/20 shadow-[2px_2px_0_rgba(0,0,0,0.15)]">
                <dt className="text-xs font-bold uppercase tracking-wider">
                  Change due
                </dt>
                <dd className="block min-w-0 max-w-full truncate mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                  {formatPrice(sale.change_minor)}
                </dd>
              </div>
            </dl>
          )}

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <Button
              ref={newSaleRef}
              type="button"
              variant="accent"
              size="lg"
              onClick={onNewSale}
              aria-keyshortcuts="N"
              className="h-14 flex-1 rounded-[14px] text-base font-bold border-[1.5px] border-ink shadow-[2px_2px_0_var(--ink)] hover:-translate-y-0.5 active:translate-y-0 transition-all"
              icon={<ShoppingCart className="size-5" aria-hidden="true" />}
            >
              New sale
              <SellKbd className="hidden bg-white/20 text-white ring-white/30 lg:inline-flex">
                N
              </SellKbd>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onPrint}
              aria-keyshortcuts="P"
              className="h-14 flex-1 rounded-[14px] text-base font-bold bg-white text-charcoal border-[1.5px] border-ink shadow-[2px_2px_0_var(--ink)] hover:-translate-y-0.5 active:translate-y-0 transition-all"
              icon={<Printer className="size-5" aria-hidden="true" />}
            >
              Print receipt
              <SellKbd className="hidden lg:inline-flex">P</SellKbd>
            </Button>
            {onDownloadPdf && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={onDownloadPdf}
                disabled={isDownloadingPdf}
                className="h-14 rounded-[14px] px-5 text-base font-bold bg-white text-charcoal border-[1.5px] border-ink shadow-[2px_2px_0_var(--ink)] hover:-translate-y-0.5 active:translate-y-0 transition-all"
                icon={<FileDown className="size-5" aria-hidden="true" />}
              >
                {isDownloadingPdf ? "PDF…" : "PDF"}
              </Button>
            )}
          </div>
        </motion.section>

        {printerAlert}

        {sharePanel}

        {/* Mobile receipt preview inline under share panel */}
        <div className="flex md:hidden flex-col items-center gap-2 pt-2">
          <p className="text-xs font-semibold tracking-wide text-stone uppercase print:hidden">
            Receipt preview · 80 mm
          </p>
          <ReceiptPreview
            sale={sale}
            pendingSync={pendingSync}
            showPrintPortal={false}
          />
        </div>
      </div>

      {/* RIGHT COLUMN: Live 80mm Receipt Preview */}
      <section
        aria-label="Receipt preview"
        className="hidden md:flex h-full min-h-0 flex-col items-center rounded-[1.75rem] bg-white dark:bg-card border-[1.5px] border-border shadow-[3px_3px_0_var(--ink)] p-4 sm:p-5 overflow-hidden print:hidden"
      >
        <div className="flex w-full items-center justify-between pb-3 border-b border-charcoal/10 dark:border-border">
          <p className="font-display text-xs font-extrabold tracking-wider uppercase text-charcoal dark:text-foreground">
            Receipt preview
          </p>
          <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-semibold text-stone">
            80 mm thermal
          </span>
        </div>
        <div className="flex-1 w-full overflow-y-auto py-3 flex justify-center">
          <ReceiptPreview
            sale={sale}
            pendingSync={pendingSync}
            showPrintPortal={true}
          />
        </div>
      </section>
    </div>
  );
}
