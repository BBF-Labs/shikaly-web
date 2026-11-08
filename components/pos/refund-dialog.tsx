"use client";

import {
  CheckCircle2,
  FileDown,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";

import { NoticeBanner, RequestErrorBanner } from "@/components/auth";
import {
  ThermalPaper,
  ThermalPrint,
  ThermalRefundReceipt,
  ThermalStyles,
} from "@/components/documents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPosSale, TPosPaymentMethod } from "@/interface";
import {
  useReceiptPdfMutation,
  useRefundThermalQuery,
} from "@/hooks/use-pos-sell";
import {
  downloadReceiptBlob,
  refundLineAmount,
  refundToThermalReceipt,
  type TRefundDecision,
} from "@/lib";
import { cn, formatDateTime } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { useTillPaperWidth } from "@/hooks/use-till-paper-width";

const REFUND_REASONS = [
  "Damaged or faulty",
  "Wrong item",
  "Expired on purchase",
  "Customer changed mind",
];

export interface IRefundSubmission {
  receiptNumber: string;
  lines: { line_id: string; quantity: number }[];
  reason: string;
  method: TPosPaymentMethod;
  amountMinor: number;
}

export interface RefundDialogProps {
  open: boolean;
  onClose: () => void;
  /** Looks a receipt up by number. */
  onLookup: (receiptNumber: string) => void;
  receipt: IPosSale | null;
  lookupPending: boolean;
  lookupError?: string | null;
  /** Online/offline, role and the owner's offline cap, for a given refund amount. */
  assess: (amountMinor: number) => TRefundDecision;
  onSubmit: (submission: IRefundSubmission) => void;
  submitPending: boolean;
  submitError?: string | null;
  /** The finished refund. */
  result: {
    refundNumber: string;
    documentId?: string | null;
    amountMinor: number;
    approvedBy: string | null;
  } | null;
}

/** Returns: find the receipt, choose what's coming back and why, then refund (with a manager's PIN where needed). */
export function RefundDialog({
  open,
  onClose,
  onLookup,
  receipt,
  lookupPending,
  lookupError,
  assess,
  onSubmit,
  submitPending,
  submitError,
  result,
}: RefundDialogProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const numberId = useId();
  const numberRef = useRef<HTMLInputElement>(null);
  const [receiptNumber, setReceiptNumber] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [reason, setReason] = useState("");
  const [method, setMethod] = useState<TPosPaymentMethod>("cash");
  const [submitted, setSubmitted] = useState<{
    lines: { name: string; quantity: number; amountMinor: number }[];
    reason: string;
    method: TPosPaymentMethod;
  } | null>(null);
  const { formatAmount, currency } = useBusinessCurrency();
  const receiptPdf = useReceiptPdfMutation();

  const blocked = assess(0);
  const lines = receipt?.lines ?? [];
  const selected = lines.filter((line) => (quantities[line.id] ?? 0) > 0);
  const amountMinor = selected.reduce(
    (sum, line) => sum + refundLineAmount(line, quantities[line.id] ?? 0),
    0,
  );
  const decision = assess(amountMinor);

  const setQuantity = (lineId: string, quantity: number, max: number) =>
    setQuantities((current) => ({
      ...current,
      [lineId]: Math.min(Math.max(quantity, 0), max),
    }));

  const submit = () => {
    if (!receipt || selected.length === 0 || !reason || !decision.allowed)
      return;
    setSubmitted({
      lines: selected.map((line) => ({
        name: line.display_name,
        quantity: quantities[line.id] ?? 0,
        amountMinor: refundLineAmount(line, quantities[line.id] ?? 0),
      })),
      reason,
      method,
    });
    onSubmit({
      receiptNumber: receipt.receipt_number,
      lines: selected.map((line) => ({
        line_id: line.id,
        quantity: quantities[line.id] ?? 0,
      })),
      reason,
      method,
      amountMinor,
    });
  };

  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title="Return or refund"
      description="Find the receipt, then choose what's coming back."
      icon={<RotateCcw className="text-(--lp-ink)" aria-hidden="true" />}
      size="md"
      initialFocus={numberRef}
    >
      {result ? (
        <div
          className="flex flex-col items-center gap-3 py-6 text-center"
          role="status"
        >
          <CheckCircle2 className="size-12 text-(--lp-ink)" aria-hidden="true" />
          <p className="block min-w-0 max-w-full truncate text-2xl font-semibold tracking-tight">
            Refunded {formatPrice(result.amountMinor)}
          </p>
          <p className="text-sm text-(--lp-muted)">
            {result.refundNumber}
            {result.approvedBy && ` · approved by ${result.approvedBy}`}
          </p>
          {receipt && submitted && (
            <RefundSlip
              receipt={receipt}
              submitted={submitted}
              result={result}
              formatAmount={formatAmount}
              currency={currency ?? ""}
            />
          )}
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            {receipt && submitted && (
              <Button
                variant="outline"
                size="lg"
                icon={<Printer aria-hidden="true" />}
                onClick={() => window.print()}
                className="sm:px-8"
              >
                Print refund receipt
              </Button>
            )}
            {result.documentId && (
              <Button
                variant="outline"
                size="lg"
                icon={<FileDown aria-hidden="true" />}
                disabled={receiptPdf.isPending}
                onClick={async () => {
                  try {
                    const blob = await receiptPdf.mutateAsync(
                      result.documentId as string,
                    );
                    downloadReceiptBlob(
                      blob,
                      `refund-${result.refundNumber.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`,
                    );
                  } catch {
                    toast.error(
                      "We could not download the refund receipt. Try again.",
                    );
                  }
                }}
                className="sm:px-8"
              >
                PDF
              </Button>
            )}
            <Button
              variant="dark"
              size="lg"
              onClick={onClose}
              className="sm:w-auto sm:px-10"
            >
              Done
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {!blocked.allowed && (
            <NoticeBanner title="Refunds are paused offline">
              {blocked.reason}
            </NoticeBanner>
          )}

          <form
            className="flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const value = receiptNumber.trim().toUpperCase();
              if (value) onLookup(value);
            }}
          >
            <label htmlFor={numberId} className="text-sm font-semibold">
              Receipt number
            </label>
            <div className="flex gap-2">
              <Input
                ref={numberRef}
                id={numberId}
                value={receiptNumber}
                onChange={(event) => setReceiptNumber(event.target.value)}
                placeholder="e.g. OSU-000101"
                autoComplete="off"
                disabled={!blocked.allowed}
                className="h-12 min-w-0 flex-1 rounded-full font-mono text-base"
              />
              <Button
                type="submit"
                variant="dark"
                size="default"
                className="h-12 w-auto px-5"
                pending={lookupPending}
                disabled={!blocked.allowed}
                icon={<Search aria-hidden="true" />}
              >
                Find
              </Button>
            </div>
          </form>
          <RequestErrorBanner
            error={
              lookupError
                ? { title: "Receipt not found", messages: [lookupError] }
                : null
            }
          />

          {receipt && (
            <>
              <div className="rounded-[1.25rem] bg-(--lp-surface) p-3">
                <p className="px-1 pb-2 text-sm text-(--lp-muted)">
                  {receipt.receipt_number} ·{" "}
                  {formatDateTime(receipt.created_at)} ·{" "}
                  {formatPrice(receipt.total_minor)} · {receipt.cashier_name}
                </p>
                <ul
                  className="flex flex-col"
                  aria-label="Items on this receipt"
                >
                  {lines.map((line) => {
                    const max = line.quantity - line.refunded_qty;
                    const quantity = quantities[line.id] ?? 0;
                    return (
                      <li
                        key={line.id}
                        className="flex items-center gap-3 px-1 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">{line.display_name}</p>
                          <p className="text-sm text-(--lp-muted)">
                            {line.quantity} ×{" "}
                            {formatPrice(line.unit_price_minor)}
                            {line.refunded_qty > 0 &&
                              ` · ${line.refunded_qty} already refunded`}
                          </p>
                        </div>
                        {max > 0 ? (
                          <div
                            role="group"
                            aria-label={`Return quantity for ${line.display_name}`}
                            className="flex items-center gap-1 rounded-full bg-(--lp-surface) p-0.5"
                          >
                            <Button
                              type="button"
                              variant="outline"
                              size="icon-xs"
                              onClick={() =>
                                setQuantity(line.id, quantity - 1, max)
                              }
                              disabled={quantity <= 0}
                              aria-label={`Return one less ${line.display_name}`}
                              className="size-8 rounded-full bg-(--lp-surface) text-(--lp-ink)"
                            >
                              <Minus className="size-4" aria-hidden="true" />
                            </Button>
                            <span className="min-w-8 text-center text-lg font-semibold tabular-nums">
                              {quantity}
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon-xs"
                              onClick={() =>
                                setQuantity(line.id, quantity + 1, max)
                              }
                              disabled={quantity >= max}
                              aria-label={`Return one more ${line.display_name}`}
                              className="size-8 rounded-full bg-(--lp-surface) text-(--lp-ink)"
                            >
                              <Plus className="size-4" aria-hidden="true" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-sm font-semibold text-(--lp-muted)">
                            Refunded
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-semibold">Reason</legend>
                <div className="flex flex-wrap gap-2">
                  {REFUND_REASONS.map((option) => (
                    <Button
                      key={option}
                      type="button"
                      aria-pressed={reason === option}
                      variant={reason === option ? "dark" : "outline"}
                      onClick={() => setReason(option)}
                      className="min-h-12 rounded-full px-4 text-sm font-semibold"
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-semibold">
                  Refund by
                </legend>
                <div role="radiogroup" className="grid grid-cols-2 gap-2">
                  {(["cash", "momo"] as const).map((option) => (
                    <Button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={method === option}
                      variant={method === option ? "dark" : "outline"}
                      onClick={() => setMethod(option)}
                      className="h-12 rounded-full text-sm font-semibold"
                    >
                      {option === "cash" ? "Cash from the drawer" : "MoMo"}
                    </Button>
                  ))}
                </div>
              </fieldset>

              {amountMinor > 0 && !decision.allowed && (
                <NoticeBanner>{decision.reason}</NoticeBanner>
              )}
              {amountMinor > 0 &&
                decision.allowed &&
                decision.needsManagerPin && (
                  <p className="flex items-center gap-2 rounded-[1.25rem] bg-(--lp-mint) px-4 py-3 text-sm font-medium text-(--lp-mint-ink)">
                    <ShieldCheck
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    A manager will enter their PIN to approve this refund.
                  </p>
                )}
              <RequestErrorBanner
                error={
                  submitError
                    ? {
                        title: "The refund didn't go through",
                        messages: [submitError],
                      }
                    : null
                }
              />

              <Button
                variant="accent"
                size="lg"
                className="h-14 w-full rounded-full text-base font-semibold"
                onClick={submit}
                pending={submitPending}
                disabled={selected.length === 0 || !reason || !decision.allowed}
              >
                {amountMinor > 0
                  ? `Refund ${formatPrice(amountMinor)}`
                  : "Choose items to refund"}
              </Button>
            </>
          )}
        </div>
      )}
    </SellDialog>
  );
}

const REFUND_PRINT_ROOT_CLASS = "shk-refund-print";
const REFUND_SLIP_CLASS = "shk-refund-slip";

function RefundSlip({
  receipt,
  submitted,
  result,
  formatAmount,
  currency,
}: {
  receipt: IPosSale;
  submitted: {
    lines: { name: string; quantity: number; amountMinor: number }[];
    reason: string;
    method: TPosPaymentMethod;
  };
  result: {
    refundNumber: string;
    documentId?: string | null;
    amountMinor: number;
    approvedBy: string | null;
  };
  formatAmount: (minor: number) => string;
  currency: string;
}) {
  const backend = useRefundThermalQuery(result.documentId);
  const paperWidthMm = useTillPaperWidth();
  const data =
    backend.data ??
    refundToThermalReceipt(
      {
        sale: receipt,
        refundNumber: result.refundNumber,
        amountMinor: result.amountMinor,
        approvedBy: result.approvedBy,
        method:
          submitted.method === "cash"
            ? "Cash"
            : submitted.method === "card"
              ? "Card"
              : "Mobile money",
        lines: submitted.lines.map((line) => ({
          ...line,
          reason: submitted.reason,
        })),
        issuedAt: new Date().toISOString(),
      },
      { formatAmount, currency },
    );

  return (
    <>
      <ThermalStyles paperWidthMm={paperWidthMm} />
      <ThermalPaper className="max-h-72 overflow-y-auto" paperWidthMm={paperWidthMm}>
        <ThermalRefundReceipt data={data} paperWidthMm={paperWidthMm} />
      </ThermalPaper>
      <ThermalPrint
        rootClass={REFUND_PRINT_ROOT_CLASS}
        slipClass={REFUND_SLIP_CLASS}
        paperWidthMm={paperWidthMm}
      >
        <ThermalStyles paperWidthMm={paperWidthMm} />
        <ThermalRefundReceipt data={data} paperWidthMm={paperWidthMm} />
      </ThermalPrint>
    </>
  );
}
