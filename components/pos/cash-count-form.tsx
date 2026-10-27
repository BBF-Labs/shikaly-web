"use client";

import { EyeOff, Minus, Plus } from "lucide-react";
import { useState } from "react";

import { NoticeBanner } from "@/components/auth";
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
  const name = denominationName(
    denomination,
    denominationLabel(denomination.value_minor, currency, exponent),
  );
  const lineTotal = lineTotalMinor(denomination, quantity);

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-[1rem] bg-(--lp-bg) p-2 pl-3 sm:grid-cols-[7rem_auto_minmax(0,1fr)]">
      <label htmlFor={inputId} className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex h-10 min-w-20 items-center justify-center rounded-full px-3 text-lg font-semibold tracking-tight",
            denomination.kind === "note"
              ? "bg-(--lp-mint) text-(--lp-mint-ink)"
              : "bg-(--lp-raise) text-(--lp-ink)",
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
          className="size-11 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface)"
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
          onChange={(event) =>
            onChange(Number(event.target.value.replace(/\D/g, "") || "0"))
          }
          onFocus={(event) => event.target.select()}
          className="h-11 w-16 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) text-center text-xl font-semibold tabular-nums sm:w-20"
        />
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className="size-11 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface)"
          disabled={disabled || quantity >= MAX_DENOMINATION_QUANTITY}
          aria-label={`One more ${name}`}
          onClick={() => onChange(quantity + 1)}
        >
          <Plus className="size-4" aria-hidden="true" />
        </Button>
      </div>
      <p
        className={cn(
          "col-span-2 pr-2 text-right text-base tabular-nums sm:col-span-1",
          lineTotal > 0 ? "font-semibold text-(--lp-ink)" : "text-(--lp-muted)",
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
  const denominations = GHS_DENOMINATIONS.filter(
    (denomination) => denomination.kind === kind,
  );
  const subtotal = denominations.reduce(
    (sum, d) => sum + lineTotalMinor(d, count[d.id] ?? 0),
    0,
  );
  return (
    <Card className="flex flex-col gap-2 rounded-[1.25rem] border-0 bg-(--lp-surface) p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3 px-2 pb-1">
        <h2
          id={`count-${kind}-title`}
          className="text-2xl font-semibold tracking-tight"
        >
          {title}
        </h2>
        <p className="text-base font-medium tabular-nums text-(--lp-muted)">
          {formatPrice(subtotal)}
        </p>
      </div>
      <ul className="flex flex-col gap-1.5">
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
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pt-6 pb-44 sm:px-6 sm:pt-8 sm:pb-40 lg:gap-6">
      <header className="flex flex-col justify-between gap-6 rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink) sm:p-8">
        <h1 className="text-balance text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.035em]">
          Count the drawer.
        </h1>
        <p className="flex max-w-2xl items-start gap-2 text-lg leading-snug">
          <EyeOff className="mt-1 size-5 shrink-0" aria-hidden="true" />
          Count every note and coin in it, float included. It&apos;s a blind
          count: you&apos;ll see what the till expected once you submit.
        </p>
        <p className="text-base opacity-80">{shiftLabel}</p>
      </header>

      <div className="grid gap-2 lg:grid-cols-2">
        <CountGroup
          title="Notes"
          kind="note"
          count={count}
          disabled={locked}
          onQuantityChange={onQuantityChange}
        />
        <div className="flex flex-col gap-2">
          <CountGroup
            title="Coins"
            kind="coin"
            count={count}
            disabled={locked}
            onQuantityChange={onQuantityChange}
          />
          <Card className="rounded-[1.25rem] border-0 bg-(--lp-surface) p-4 sm:p-5">
            <label
              htmlFor="cash-up-note"
              className="px-2 text-2xl font-semibold tracking-tight"
            >
              Note{" "}
              <span className="text-base font-normal text-(--lp-muted)">
                (optional)
              </span>
            </label>
            <textarea
              id="cash-up-note"
              value={note}
              maxLength={NOTE_MAX_LENGTH}
              disabled={locked}
              onChange={(event) => onNoteChange(event.target.value)}
              rows={3}
              placeholder="Anything your manager should know, e.g. a torn note set aside."
              className="mt-3 w-full resize-none rounded-[1rem] border-0 bg-(--lp-bg) p-3 text-base text-(--lp-ink) outline-none placeholder:text-(--lp-muted) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 disabled:opacity-60"
            />
          </Card>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="flex w-full flex-col gap-3 rounded-[1.25rem] bg-(--lp-ink) p-3 pl-6 text-(--lp-bg) sm:flex-row sm:items-center sm:justify-between">
            <div aria-live="polite">
              <p className="text-sm opacity-75">Counted so far</p>
              <p className="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
                {formatPrice(totalMinor)}
              </p>
            </div>
            <Button
              variant="accent"
              size="lg"
              className="h-14 sm:w-auto sm:min-w-56 text-lg"
              onClick={() => setConfirming(true)}
              disabled={locked}
              arrow
            >
              Review and submit
            </Button>
          </div>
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
          <div className="mx-auto w-full max-w-6xl px-4 pb-3 sm:px-6">
            <NoticeBanner live>{error}</NoticeBanner>
          </div>
        )}
      </div>
    </div>
  );
}
