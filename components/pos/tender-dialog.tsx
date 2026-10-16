"use client";

import { Banknote, CreditCard, Smartphone, Wallet } from "lucide-react";
import { useId, useRef, useState } from "react";

import { PillButton, RequestErrorBanner } from "@/components/auth";
import type { IPosPayment, TMomoNetwork, TPosPaymentMethod } from "@/interface";
import { changeDue, pressAmountKey, quickTenderAmounts } from "@/lib";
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
  const [tenderedMinor, setTenderedMinor] = useState(0);
  const [network, setNetwork] = useState<TMomoNetwork>("mtn");
  const [reference, setReference] = useState("");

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

  const pressKey = (key: TSellKeypadKey) => setTenderedMinor((current) => pressAmountKey(current, key));

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (event.key === "Enter" && target.tagName !== "BUTTON") {
      event.preventDefault();
      confirm();
      return;
    }
    if (method !== "cash" || target.tagName === "INPUT") return;
    if (/^\d$/.test(event.key)) pressKey(event.key as TSellKeypadKey);
    else if (event.key === "Backspace") pressKey("backspace");
    else return;
    event.preventDefault();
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

          <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-3 gap-2">
            {METHODS.map((option) => {
              const disabled = option.value === "card" && !cardEnabled;
              const active = method === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-disabled={disabled || undefined}
                  aria-describedby={disabled ? "tender-card-hint" : undefined}
                  onClick={() => !disabled && setMethod(option.value)}
                  className={cn(
                    "pressable flex h-16 flex-col items-center justify-center gap-1 rounded-2xl text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ember/30 [&_svg]:size-5",
                    active ? "bg-ember text-white" : "bg-white text-charcoal ring-1 ring-charcoal/10 hover:bg-sand",
                    disabled && "cursor-not-allowed bg-sand text-stone/70 ring-0 hover:bg-sand",
                  )}
                >
                  {option.icon}
                  {option.label}
                </button>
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
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setTenderedMinor(amount)}
                    aria-pressed={tenderedMinor === amount}
                    className={cn(
                      "pressable h-13 rounded-2xl text-base font-bold tabular-nums outline-none focus-visible:ring-4 focus-visible:ring-ember/30",
                      tenderedMinor === amount ? "bg-charcoal text-white" : "bg-white ring-1 ring-charcoal/10 hover:bg-sand",
                    )}
                  >
                    {index === 0 ? `Exact ${formatGHS(amount)}` : formatGHS(amount)}
                  </button>
                ))}
              </div>
              <dl className="grid grid-cols-2 gap-2" aria-live="polite">
                <div className="rounded-2xl bg-white px-4 py-3 ring-1 ring-charcoal/5">
                  <dt className="text-xs text-stone">Cash received</dt>
                  <dd className="font-display text-2xl font-extrabold tracking-tight tabular-nums">{formatGHS(tenderedMinor)}</dd>
                </div>
                <div className={cn("rounded-2xl px-4 py-3", cashReady && tenderedMinor > 0 ? "bg-mint text-mint-ink" : "bg-sand text-stone")}>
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
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={network === option.value}
                    onClick={() => setNetwork(option.value)}
                    className={cn(
                      "pressable h-12 rounded-2xl text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ember/30",
                      network === option.value ? "bg-charcoal text-white" : "bg-white ring-1 ring-charcoal/10 hover:bg-sand",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <label htmlFor={referenceId} className="text-sm font-semibold">
                Transaction ID from the customer&apos;s confirmation
              </label>
              <input
                id={referenceId}
                value={reference}
                onChange={(event) => setReference(event.target.value.toUpperCase())}
                autoComplete="off"
                placeholder="e.g. 7841203356"
                className="h-12 w-full rounded-xl bg-white px-3.5 font-mono text-base tracking-wide ring-1 ring-charcoal/10 outline-none focus-visible:ring-2 focus-visible:ring-ember"
              />
              <p className="text-xs text-stone">
                Check the customer&apos;s MoMo message shows {formatGHS(totalMinor)} paid to your number before confirming.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {method === "cash" ? (
            <SellKeypad label="Cash keypad" onKey={pressKey} disabled={pending} />
          ) : (
            <div className="hidden flex-1 items-center justify-center rounded-[1.5rem] bg-white/60 p-6 text-center text-sm text-stone md:flex">
              No change to work out for MoMo. Confirm once the money has landed.
            </div>
          )}
          <RequestErrorBanner error={error ? { title: "The sale didn't go through", messages: [error] } : null} />
          <PillButton
            onClick={confirm}
            disabled={!ready}
            pending={pending}
            className="h-16 text-lg"
          >
            {method === "momo" ? "Confirm MoMo received" : cashReady ? "Complete sale" : `Enter at least ${formatGHS(totalMinor)}`}
          </PillButton>
        </div>
      </div>
    </SellDialog>
  );
}
