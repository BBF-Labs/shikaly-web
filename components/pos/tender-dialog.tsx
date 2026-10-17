"use client";

import { Banknote, CreditCard, Smartphone, Wallet } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPosPayment, TMomoNetwork, TPosPaymentMethod } from "@/interface";
import { appendCediKey, changeDue, minorToCediString, parseCediStringToMinor, quickTenderAmounts } from "@/lib";
import { cn, formatGHS } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";
import { SellKeypad, type TSellKeypadKey } from "./sell-keypad";

const MOMO_NETWORKS: { value: TMomoNetwork; label: string }[] = [
  { value: "mtn", label: "MTN MoMo" },
  { value: "telecel", label: "Telecel Cash" },
  { value: "at", label: "AT Money" },
];

const MIN_MOMO_REFERENCE_LENGTH = 4;

export interface TenderDialogProps {
  open: boolean;
  totalMinor: number;
  itemCount: number;
  pending?: boolean;
  error?: string | null;
  /** Offline sales are saved on the till and synced later. */
  offline: boolean;
  /** Card needs the business's payouts verified first. */
  cardEnabled: boolean;
  onCancel: () => void;
  onConfirm: (payment: IPosPayment) => void;
}

const METHODS: { value: TPosPaymentMethod; label: string; icon: React.ReactNode }[] = [
  { value: "cash", label: "Cash", icon: <Banknote aria-hidden="true" /> },
  { value: "momo", label: "MoMo", icon: <Smartphone aria-hidden="true" /> },
  { value: "card", label: "Card", icon: <CreditCard aria-hidden="true" /> },
];

/** Taking payment: cash with a keypad, quick notes and change due; MoMo confirmed by hand; card when payouts are on. */
export function TenderDialog({
  open,
  totalMinor,
  itemCount,
  pending,
  error,
  offline,
  cardEnabled,
  onCancel,
  onConfirm,
}: TenderDialogProps) {
  const referenceId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [method, setMethod] = useState<TPosPaymentMethod>("cash");
  const [tenderedInput, setTenderedInput] = useState("");
  const [network, setNetwork] = useState<TMomoNetwork>("mtn");
  const [reference, setReference] = useState("");

  useEffect(() => {
    if (open) {
      setTenderedInput("");
      setReference("");
      setMethod("cash");
    }
  }, [open]);

  const tenderedMinor = parseCediStringToMinor(tenderedInput);
  const change = changeDue(totalMinor, tenderedMinor);
  const cashReady = tenderedMinor >= totalMinor;
  const momoReady = reference.trim().length >= MIN_MOMO_REFERENCE_LENGTH;
  const ready = !pending && (method === "cash" ? cashReady : method === "momo" ? momoReady : false);

  const confirm = () => {
    if (!ready) return;
    if (method === "cash") {
      onConfirm({ method: "cash", amount_minor: totalMinor, tendered_minor: tenderedMinor });
    } else if (method === "momo") {
      onConfirm({ method: "momo", amount_minor: totalMinor, momo_network: network, reference: reference.trim() });
    }
  };

  const pressKey = (key: TSellKeypadKey) => {
    setTenderedInput((current) => appendCediKey(current, key));
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (event.key === "Enter" && target.tagName !== "BUTTON") {
      event.preventDefault();
      confirm();
      return;
    }
    if (method !== "cash" || target.tagName === "INPUT") return;
    if (event.key === "." || event.key === ",") {
      pressKey(".");
      event.preventDefault();
      return;
    }
    if (/^\d$/.test(event.key)) {
      pressKey(event.key as TSellKeypadKey);
      event.preventDefault();
      return;
    }
    if (event.key === "Backspace") {
      pressKey("backspace");
      event.preventDefault();
      return;
    }
    if (event.key === "Escape" || event.key.toLowerCase() === "c") {
      pressKey("clear");
      event.preventDefault();
      return;
    }
  };

  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title="Take payment"
      description={`${itemCount} ${itemCount === 1 ? "item" : "items"}${offline ? " · offline: the sale is saved on this till and syncs later" : ""}`}
      icon={<Wallet className="text-ember" aria-hidden="true" />}
      size="lg"
      initialFocus={bodyRef}
    >
      <div
        ref={bodyRef}
        tabIndex={-1}
        aria-label="Payment. Type the cash received, then press Enter."
        className="grid gap-5 outline-none md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
        onKeyDown={handleKeyDown}
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-[1.5rem] bg-charcoal px-5 py-4 text-white">
            <p className="text-sm text-white/70">Amount due</p>
            <p className="font-display text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">{formatGHS(totalMinor)}</p>
          </div>

          <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-3 gap-2.5">
            {METHODS.map((option) => {
              const disabled = option.value === "card" && !cardEnabled;
              const active = method === option.value;
              return (
                <Button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-disabled={disabled || undefined}
                  aria-describedby={disabled ? "tender-card-hint" : undefined}
                  variant={
                    active
                      ? option.value === "cash"
                        ? "forest"
                        : option.value === "momo"
                          ? "accent"
                          : "outline"
                      : "outline"
                  }
                  disabled={disabled}
                  onClick={() => !disabled && setMethod(option.value)}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-1 rounded-2xl text-sm font-bold [&_svg]:size-5",
                    !active && !disabled && "bg-white text-charcoal",
                    disabled && "cursor-not-allowed bg-sand text-stone/50 border-stone/20 pointer-events-none",
                  )}
                >
                  {option.icon}
                  {option.label}
                </Button>
              );
            })}
          </div>
          {!cardEnabled && (
            <p id="tender-card-hint" className="-mt-2 text-xs text-stone">
              Card needs payout verification. Ask the owner to verify the business.
            </p>
          )}

          {method === "cash" && (
            <>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Quick amounts">
                {quickTenderAmounts(totalMinor).map((amount, index) => (
                  <Button
                    key={amount}
                    type="button"
                    variant={tenderedMinor === amount ? "dark" : "outline"}
                    onClick={() => setTenderedInput(minorToCediString(amount))}
                    aria-pressed={tenderedMinor === amount}
                    className="h-13 rounded-2xl text-base font-bold tabular-nums"
                  >
                    {index === 0 ? `Exact ${formatGHS(amount)}` : formatGHS(amount)}
                  </Button>
                ))}
              </div>
              <dl className="grid grid-cols-2 gap-2" aria-live="polite">
                <div className="relative flex flex-col justify-between rounded-2xl bg-white px-4 py-3 ring-1 ring-charcoal/5 dark:bg-card dark:ring-border">
                  <div className="flex items-center justify-between">
                    <dt className="text-xs text-stone">Cash received</dt>
                    {tenderedInput && (
                      <button
                        type="button"
                        onClick={() => setTenderedInput("")}
                        className="text-[11px] font-semibold text-stone hover:text-ember transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <dd className="font-display text-2xl font-extrabold tracking-tight tabular-nums text-charcoal dark:text-foreground">
                    {tenderedInput ? (
                      tenderedInput.endsWith(".") ? (
                        <span>GHS {tenderedInput}</span>
                      ) : (
                        formatGHS(tenderedMinor)
                      )
                    ) : (
                      <span className="text-stone/50 font-normal">GHS 0.00</span>
                    )}
                  </dd>
                </div>
                <div className={cn("rounded-2xl px-4 py-3 transition-colors duration-200", cashReady && tenderedMinor > 0 ? "bg-mint text-mint-ink" : "bg-sand text-stone")}>
                  <dt className="text-xs">Change due</dt>
                  <dd className="font-display text-2xl font-extrabold tracking-tight tabular-nums">{formatGHS(change)}</dd>
                </div>
              </dl>
            </>
          )}

          {method === "momo" && (
            <div className="flex flex-col gap-3">
              <div role="radiogroup" aria-label="MoMo network" className="grid grid-cols-3 gap-2">
                {MOMO_NETWORKS.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={network === option.value}
                    variant={network === option.value ? "accent" : "outline"}
                    onClick={() => setNetwork(option.value)}
                    className="flex h-12 items-center justify-center rounded-[12px] text-sm font-bold"
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
              <label htmlFor={referenceId} className="text-sm font-semibold">
                Transaction ID from the customer&apos;s confirmation
              </label>
              <Input
                id={referenceId}
                value={reference}
                onChange={(event) => setReference(event.target.value.toUpperCase())}
                autoComplete="off"
                placeholder="e.g. 7841203356"
                className="h-12 rounded-[12px] font-mono text-base tracking-wide uppercase"
              />
              <p className="text-xs text-stone">
                Check the customer&apos;s MoMo message shows {formatGHS(totalMinor)} paid to your number before confirming.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {method === "cash" ? (
            <div className="flex flex-col gap-2.5">
              <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-3.5 font-display text-sm font-bold text-stone">
                  GHS
                </span>
                <Input
                  id="tender-amount-input"
                  type="text"
                  inputMode="decimal"
                  value={tenderedInput}
                  onChange={(event) => {
                    const val = event.target.value.replace(/[^0-9.]/g, "");
                    const dotCount = (val.match(/\./g) || []).length;
                    if (dotCount <= 1) {
                      const parts = val.split(".");
                      if (parts[1] && parts[1].length > 2) return;
                      setTenderedInput(val);
                    }
                  }}
                  placeholder="0.00"
                  className="h-12 rounded-[12px] pl-14 pr-14 font-display text-2xl font-extrabold tracking-tight tabular-nums text-charcoal dark:text-foreground"
                />
                {tenderedInput && (
                  <button
                    type="button"
                    onClick={() => setTenderedInput("")}
                    className="absolute right-3.5 text-xs font-semibold text-stone hover:text-ember transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
              <SellKeypad label="Cash keypad" onKey={pressKey} disabled={pending} />
            </div>
          ) : (
            <div className="hidden flex-1 items-center justify-center rounded-[1.5rem] bg-white/60 p-6 text-center text-sm text-stone md:flex">
              No change to work out for MoMo. Confirm once the money has landed.
            </div>
          )}
          <RequestErrorBanner error={error ? { title: "The sale didn't go through", messages: [error] } : null} />
          <Button
            onClick={confirm}
            disabled={!ready}
            pending={pending}
            size="lg"
            variant="accent"
            className="h-16 rounded-[14px] text-lg font-bold w-full"
          >
            {method === "momo" ? "Confirm MoMo received" : cashReady ? "Complete sale" : `Enter at least ${formatGHS(totalMinor)}`}
          </Button>
        </div>
      </div>
    </SellDialog>
  );
}
