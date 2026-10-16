"use client";

import { CheckCircle2, Minus, Plus, RotateCcw, Search, ShieldCheck } from "lucide-react";
import { useId, useRef, useState } from "react";

import { NoticeBanner, PillButton, RequestErrorBanner } from "@/components/auth";
import type { IPosSale, TPosPaymentMethod } from "@/interface";
import { refundLineAmount, type TRefundDecision } from "@/lib";
import { cn, formatDateTime, formatGHS } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";

const REFUND_REASONS = ["Damaged or faulty", "Wrong item", "Expired on purchase", "Customer changed mind"];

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
  result: { refundNumber: string; amountMinor: number; approvedBy: string | null } | null;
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
  const numberId = useId();
  const numberRef = useRef<HTMLInputElement>(null);
  const [receiptNumber, setReceiptNumber] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [reason, setReason] = useState("");
  const [method, setMethod] = useState<TPosPaymentMethod>("cash");

  const blocked = assess(0);
  const lines = receipt?.lines ?? [];
  const selected = lines.filter((line) => (quantities[line.id] ?? 0) > 0);
  const amountMinor = selected.reduce((sum, line) => sum + refundLineAmount(line, quantities[line.id] ?? 0), 0);
  const decision = assess(amountMinor);

  const setQuantity = (lineId: string, quantity: number, max: number) =>
    setQuantities((current) => ({ ...current, [lineId]: Math.min(Math.max(quantity, 0), max) }));

  const submit = () => {
    if (!receipt || selected.length === 0 || !reason || !decision.allowed) return;
    onSubmit({
      receiptNumber: receipt.receipt_number,
      lines: selected.map((line) => ({ line_id: line.id, quantity: quantities[line.id] ?? 0 })),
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
      icon={<RotateCcw className="text-ember" aria-hidden="true" />}
      size="md"
      initialFocus={numberRef}
    >
      {result ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center" role="status">
          <CheckCircle2 className="size-12 text-forest" aria-hidden="true" />
          <p className="font-display text-2xl font-extrabold tracking-tight">Refunded {formatGHS(result.amountMinor)}</p>
          <p className="text-sm text-stone">
            {result.refundNumber}
            {result.approvedBy && ` · approved by ${result.approvedBy}`}
          </p>
          <PillButton variant="dark" onClick={onClose} className="mt-2 sm:w-auto sm:px-10">
            Done
          </PillButton>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {!blocked.allowed && (
            <NoticeBanner title="Refunds are paused offline">{blocked.reason}</NoticeBanner>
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
              <input
                ref={numberRef}
                id={numberId}
                value={receiptNumber}
                onChange={(event) => setReceiptNumber(event.target.value)}
                placeholder="e.g. OSU-000101"
                autoComplete="off"
                disabled={!blocked.allowed}
                className="h-12 min-w-0 flex-1 rounded-xl bg-white px-3.5 font-mono text-base uppercase ring-1 ring-charcoal/10 outline-none placeholder:normal-case focus-visible:ring-2 focus-visible:ring-ember disabled:opacity-60"
              />
              <PillButton type="submit" variant="dark" size="md" className="h-12 w-auto px-5" pending={lookupPending} disabled={!blocked.allowed} icon={<Search aria-hidden="true" />}>
                Find
              </PillButton>
            </div>
          </form>
          <RequestErrorBanner error={lookupError ? { title: "Receipt not found", messages: [lookupError] } : null} />

          {receipt && (
            <>
              <div className="rounded-2xl bg-white p-3 ring-1 ring-charcoal/5">
                <p className="px-1 pb-2 text-xs text-stone">
                  {receipt.receipt_number} · {formatDateTime(receipt.created_at)} · {formatGHS(receipt.total_minor)} · {receipt.cashier_name}
                </p>
                <ul className="flex flex-col divide-y divide-charcoal/5" aria-label="Items on this receipt">
                  {lines.map((line) => {
                    const max = line.quantity - line.refunded_qty;
                    const quantity = quantities[line.id] ?? 0;
                    return (
                      <li key={line.id} className="flex items-center gap-3 px-1 py-2.5">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">{line.name}</p>
                          <p className="text-xs text-stone">
                            {line.quantity} × {formatGHS(line.unit_price_minor)}
                            {line.refunded_qty > 0 && ` · ${line.refunded_qty} already refunded`}
                          </p>
                        </div>
                        {max > 0 ? (
                          <div role="group" aria-label={`Return quantity for ${line.name}`} className="flex items-center gap-1 rounded-full bg-sand p-0.5">
                            <button
                              type="button"
                              onClick={() => setQuantity(line.id, quantity - 1, max)}
                              disabled={quantity <= 0}
                              aria-label={`Return one less ${line.name}`}
                              className="pressable inline-flex size-12 items-center justify-center rounded-full bg-white outline-none focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-40"
                            >
                              <Minus className="size-4" aria-hidden="true" />
                            </button>
                            <span className="min-w-8 text-center font-display text-lg font-extrabold tabular-nums">{quantity}</span>
                            <button
                              type="button"
                              onClick={() => setQuantity(line.id, quantity + 1, max)}
                              disabled={quantity >= max}
                              aria-label={`Return one more ${line.name}`}
                              className="pressable inline-flex size-12 items-center justify-center rounded-full bg-white outline-none focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-40"
                            >
                              <Plus className="size-4" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-stone">Refunded</span>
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
                    <button
                      key={option}
                      type="button"
                      aria-pressed={reason === option}
                      onClick={() => setReason(option)}
                      className={cn(
                        "pressable min-h-11 rounded-full px-4 text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ember/30",
                        reason === option ? "bg-charcoal text-white" : "bg-white ring-1 ring-charcoal/10 hover:bg-sand",
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-semibold">Refund by</legend>
                <div role="radiogroup" className="grid grid-cols-2 gap-2">
                  {(["cash", "momo"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={method === option}
                      onClick={() => setMethod(option)}
                      className={cn(
                        "pressable h-12 rounded-2xl text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ember/30",
                        method === option ? "bg-charcoal text-white" : "bg-white ring-1 ring-charcoal/10 hover:bg-sand",
                      )}
                    >
                      {option === "cash" ? "Cash from the drawer" : "MoMo"}
                    </button>
                  ))}
                </div>
              </fieldset>

              {amountMinor > 0 && !decision.allowed && <NoticeBanner>{decision.reason}</NoticeBanner>}
              {amountMinor > 0 && decision.allowed && decision.needsManagerPin && (
                <p className="flex items-center gap-2 rounded-2xl bg-mint px-4 py-3 text-sm font-medium text-mint-ink">
                  <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                  A manager will enter their PIN to approve this refund.
                </p>
              )}
              <RequestErrorBanner error={submitError ? { title: "The refund didn't go through", messages: [submitError] } : null} />

              <PillButton
                variant="primary"
                onClick={submit}
                pending={submitPending}
                disabled={selected.length === 0 || !reason || !decision.allowed}
              >
                {amountMinor > 0 ? `Refund ${formatGHS(amountMinor)}` : "Choose items to refund"}
              </PillButton>
            </>
          )}
        </div>
      )}
    </SellDialog>
  );
}
