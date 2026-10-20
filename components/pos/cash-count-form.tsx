"use client";

import { EyeOff, Minus, Plus } from "lucide-react";
import { useState } from "react";

import { Eyebrow, NoticeBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import {
  type IDenomination,
  type TCashCount,
  GHS_DENOMINATIONS,
  MAX_DENOMINATION_QUANTITY,
  denominationLabel,
  lineTotalMinor,
} from "@/lib";
import { cn } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

const NOTE_MAX_LENGTH = 500;

export interface CashCountFormProps {
  count: TCashCount;
  totalMinor: number;
  onQuantityChange: (denominationId: string, quantity: number) => void;
  note: string;
  onNoteChange: (note: string) => void;
  onSubmit: () => void;
  pending: boolean;
  error?: string | null;
  /** "Efua Owusu · opened 08:02", already formatted. */
  shiftLabel: string;
}

function denominationName(denomination: IDenomination, label: string): string {
  return `${label} ${denomination.kind}s`;
}

function CountRow({
  denomination,
  quantity,
  disabled,
  onChange,
}: {
  denomination: IDenomination;
  quantity: number;
  disabled: boolean;
  onChange: (quantity: number) => void;
}) {
  const { currency, exponent, format: formatPrice } = useBusinessCurrency();
  const inputId = `count-${denomination.id}`;
  const name = denominationName(denomination, denominationLabel(denomination.value_minor, currency, exponent));
  const lineTotal = lineTotalMinor(denomination, quantity);

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2.5 sm:grid-cols-[8rem_auto_minmax(0,1fr)]">
      <label htmlFor={inputId} className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex h-9 min-w-19 items-center justify-center rounded-lg px-2 font-display text-base font-extrabold tracking-tight",
            denomination.kind === "note" ? "bg-mint text-mint-ink" : "rounded-[8px] bg-ember-soft text-charcoal",
          )}
        >
          {denominationLabel(denomination.value_minor, currency, exponent)}
        </span>
        <span className="sr-only">{name}</span>
      </label>
      <div className="flex items-center gap-1.5 justify-self-end sm:justify-self-start">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className="size-11 rounded-[10px]"
          disabled={disabled || quantity <= 0}
          aria-label={`One fewer ${name}`}
          onClick={() => onChange(quantity - 1)}
        >
          <Minus className="size-4" aria-hidden="true" />
        </Button>
        <Input
          id={inputId}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          disabled={disabled}
          value={quantity === 0 ? "" : String(quantity)}
          placeholder="0"
          maxLength={String(MAX_DENOMINATION_QUANTITY).length}
          onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, "") || "0"))}
          onFocus={(event) => event.target.select()}
          className="h-11 w-16 rounded-[10px] bg-white text-center font-display text-xl font-extrabold tabular-nums sm:w-20 border-[1.5px] border-border focus:border-ink dark:bg-card dark:text-foreground"
        />
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className="size-11 rounded-[10px]"
          disabled={disabled || quantity >= MAX_DENOMINATION_QUANTITY}
          aria-label={`One more ${name}`}
          onClick={() => onChange(quantity + 1)}
        >
          <Plus className="size-4" aria-hidden="true" />
        </Button>
      </div>
      <p
        className={cn(
          "col-span-2 text-right text-sm tabular-nums sm:col-span-1",
          lineTotal > 0 ? "font-semibold text-charcoal dark:text-foreground" : "text-stone/70 dark:text-muted-foreground",
        )}
      >
        {formatPrice(lineTotal)}
      </p>
    </li>
  );
}

function CountGroup({
  title,
  kind,
  count,
  disabled,
  onQuantityChange,
}: {
  title: string;
  kind: IDenomination["kind"];
  count: TCashCount;
  disabled: boolean;
  onQuantityChange: (denominationId: string, quantity: number) => void;
}) {
  const { format: formatPrice } = useBusinessCurrency();
  const denominations = GHS_DENOMINATIONS.filter((denomination) => denomination.kind === kind);
  const subtotal = denominations.reduce((sum, d) => sum + lineTotalMinor(d, count[d.id] ?? 0), 0);
  return (
    <Card className="rounded-[16px] border-[1.5px] border-border bg-card p-5 shadow-xs dark:bg-card sm:p-6">
      <div className="flex items-baseline justify-between gap-3 border-b border-border pb-3">
        <h2 id={`count-${kind}-title`} className="font-display text-xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
          {title}
        </h2>
        <p className="text-sm font-semibold tabular-nums text-stone dark:text-muted-foreground">{formatPrice(subtotal)}</p>
      </div>
      <ul className="divide-y divide-border">
        {denominations.map((denomination) => (
          <CountRow
            key={denomination.id}
            denomination={denomination}
            quantity={count[denomination.id] ?? 0}
            disabled={disabled}
            onChange={(quantity) => onQuantityChange(denomination.id, quantity)}
          />
        ))}
      </ul>
    </Card>
  );
}

/**
 * C4, the blind cash-up: the cashier counts the drawer note by note and coin by coin. The expected
 * cash is never shown here — only the running total of what they've counted — so the count can't
 * be nudged towards a number. Submitting asks once more, since a count can't be changed after.
 */
export function CashCountForm({
  count,
  totalMinor,
  onQuantityChange,
  note,
  onNoteChange,
  onSubmit,
  pending,
  error,
  shiftLabel,
}: CashCountFormProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const [confirming, setConfirming] = useState(false);
  const locked = pending || confirming;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pt-6 pb-44 sm:px-6 sm:pt-8 sm:pb-40 lg:gap-6">
      <div className="flex flex-col gap-2">
        <Eyebrow className="text-ember">End of shift · {shiftLabel}</Eyebrow>
        <h1 className="font-display text-[2rem] leading-[1.05] font-extrabold tracking-tight sm:text-[2.5rem]">
          Count your cash drawer
        </h1>
        <p className="flex max-w-2xl items-start gap-2 text-[0.9375rem] text-stone dark:text-muted-foreground">
          <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Count every note and coin in the drawer, float included. This is a blind count: you&apos;ll see what
          the till expected once you submit.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <CountGroup title="Notes" kind="note" count={count} disabled={locked} onQuantityChange={onQuantityChange} />
        <div className="flex flex-col gap-4 lg:gap-6">
          <CountGroup title="Coins" kind="coin" count={count} disabled={locked} onQuantityChange={onQuantityChange} />
          <Card className="rounded-[16px] border-[1.5px] border-border bg-card p-5 shadow-xs dark:bg-card sm:p-6">
            <label htmlFor="cash-up-note" className="font-display text-xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              Note <span className="font-body text-sm font-semibold text-stone dark:text-muted-foreground">(optional)</span>
            </label>
            <textarea
              id="cash-up-note"
              value={note}
              maxLength={NOTE_MAX_LENGTH}
              disabled={locked}
              onChange={(event) => onNoteChange(event.target.value)}
              rows={3}
              placeholder="Anything your manager should know, e.g. a torn note set aside."
              className="mt-3 w-full resize-none rounded-[12px] border-[1.5px] border-border bg-paper p-3 text-sm text-charcoal dark:text-foreground outline-none placeholder:text-stone/70 focus:border-ink dark:bg-card dark:focus:border-foreground disabled:opacity-60"
            />
          </Card>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-white/95 dark:bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div aria-live="polite">
            <p className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">Counted so far</p>
            <p className="font-display text-[1.875rem] leading-tight font-extrabold tracking-tight tabular-nums text-charcoal dark:text-foreground">
              {formatPrice(totalMinor)}
            </p>
          </div>
          <Button
            variant="forest"
            size="default"
            className="sm:w-auto sm:min-w-56"
            onClick={() => setConfirming(true)}
            disabled={locked}
            arrow
          >
            Review and submit
          </Button>
        </div>

        <ConfirmDialog
          open={confirming}
          onOpenChange={setConfirming}
          title="Submit cash count?"
          description={`Submit ${formatPrice(totalMinor)} as your final counted cash? Once submitted, this count cannot be changed.`}
          confirmLabel="Submit count"
          cancelLabel="Keep counting"
          isPending={pending}
          pendingLabel="Submitting count…"
          variant="forest"
          onConfirm={() => {
            setConfirming(false);
            onSubmit();
          }}
        />
        {error && (
          <div className="mx-auto w-full max-w-5xl px-4 pb-3 sm:px-6">
            <NoticeBanner live>{error}</NoticeBanner>
          </div>
        )}
      </div>
    </div>
  );
}
