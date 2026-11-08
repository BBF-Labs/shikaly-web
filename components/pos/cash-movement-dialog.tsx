"use client";

import { ArrowLeftRight, Loader2 } from "lucide-react";
import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TCashMovementType } from "@/interface";
import { CASH_MOVEMENT_NOTE_MAX, CASH_MOVEMENT_REASON_MAX, CASH_MOVEMENT_TYPES, pressAmountKey, validateCashMovement } from "@/lib";
import { cn } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";
import { SellKeypad, type TSellKeypadKey } from "./sell-keypad";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface ICashMovementDraft {
  type: TCashMovementType;
  amountMinor: number;
  reason: string;
  note: string;
}

export interface CashMovementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (draft: ICashMovementDraft) => void;
  pending: boolean;
  offline: boolean;
  error?: string | null;
}

/** Cash put into or taken out of the drawer outside a sale: pay-in, payout or drop. */
export function CashMovementDialog({ open, onOpenChange, onSubmit, pending, offline, error }: CashMovementDialogProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const bodyRef = useRef<HTMLDivElement>(null);
  const reasonId = useId();
  const noteId = useId();
  const [type, setType] = useState<TCashMovementType>("pay_in");
  const [amountMinor, setAmountMinor] = useState(0);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);

  const problem = validateCashMovement({ amountMinor, reason });
  const hint = CASH_MOVEMENT_TYPES.find((option) => option.value === type)?.hint;

  const reset = () => {
    setType("pay_in");
    setAmountMinor(0);
    setReason("");
    setNote("");
    setTouched(false);
  };

  const submit = () => {
    setTouched(true);
    if (problem || pending) return;
    onSubmit({ type, amountMinor, reason, note });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if ((event.target as HTMLElement).closest("input, [data-cash-actions]")) return;
    if (/^\d$/.test(event.key)) setAmountMinor((current) => pressAmountKey(current, event.key));
    else if (event.key === "Backspace") setAmountMinor((current) => pressAmountKey(current, "backspace"));
    else return;
    event.preventDefault();
  };

  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
      title="Cash in/out"
      description={offline ? "This till is offline. It's saved here and syncs when the connection is back." : "Record cash added to or taken from the drawer."}
      icon={<ArrowLeftRight className="text-(--lp-ink)" aria-hidden="true" />}
      size="lg"
      initialFocus={bodyRef}
    >
      <div ref={bodyRef} tabIndex={-1} className="grid min-w-0 gap-5 outline-none md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]" onKeyDown={handleKeyDown}>
        <section className="flex min-w-0 flex-col justify-between gap-4 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:p-5">
          <div>
            <p className="text-sm font-semibold text-(--lp-muted)">Cash movement</p>
            <p className="mt-1 text-lg font-semibold">{CASH_MOVEMENT_TYPES.find((option) => option.value === type)?.label}</p>
            <p className="mt-1 text-sm leading-relaxed text-(--lp-muted)">{hint}</p>
          </div>
          <div aria-live="polite">
            <p className="text-sm text-(--lp-muted)">Amount</p>
            <span className="mt-1 block break-words text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
              {type === "pay_in" ? "+" : "−"} {formatPrice(amountMinor)}
            </span>
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-4">
        <div role="radiogroup" aria-label="Type" className="grid grid-cols-3 gap-1 rounded-[1.25rem] bg-(--lp-surface) p-1">
          {CASH_MOVEMENT_TYPES.map((option) => (
            <Button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={type === option.value}
              variant={type === option.value ? "dark" : "ghost"}
              onClick={() => setType(option.value)}
              className={cn("h-12 rounded-full text-sm font-semibold", type !== option.value && "text-(--lp-muted) hover:text-(--lp-ink)")}
            >
              {option.label}
            </Button>
          ))}
        </div>

        <SellKeypad label="Amount keypad" variant="pin" onKey={(key: TSellKeypadKey) => setAmountMinor((current) => pressAmountKey(current, key))} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor={reasonId} className="text-sm font-semibold text-(--lp-ink)">
            Reason
          </label>
          <Input
            id={reasonId}
            value={reason}
            maxLength={CASH_MOVEMENT_REASON_MAX}
            onChange={(event) => setReason(event.target.value)}
            placeholder={type === "pay_in" ? "Extra change from the bank" : type === "payout" ? "Fuel for delivery" : "To the safe"}
            className="h-11 text-base"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={noteId} className="text-sm font-semibold text-(--lp-ink)">
            Note <span className="font-normal text-(--lp-muted)">(optional)</span>
          </label>
          <Input
            id={noteId}
            value={note}
            maxLength={CASH_MOVEMENT_NOTE_MAX}
            onChange={(event) => setNote(event.target.value)}
            className="h-11 text-base"
          />
        </div>

        {(touched && problem) || error ? (
          <p role="alert" className="rounded-[1.25rem] bg-(--lp-surface) px-4 py-3 text-sm font-medium text-(--lp-ink)">
            {error ?? problem}
          </p>
        ) : null}

        <div data-cash-actions className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button type="button" variant="outline" size="lg" onClick={() => onOpenChange(false)} className="sm:flex-1">
            Cancel
          </Button>
          <Button type="button" variant="dark" size="lg" onClick={submit} disabled={pending} className="sm:flex-1">
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            Save {CASH_MOVEMENT_TYPES.find((option) => option.value === type)?.label.toLowerCase()}
          </Button>
        </div>
        </div>
      </div>
    </SellDialog>
  );
}
