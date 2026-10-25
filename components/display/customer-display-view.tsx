"use client";

import { CreditCard, QrCode as QrIcon, ShoppingBasket } from "lucide-react";
import { useEffect, useState } from "react";

import { PaymentSuccess } from "@/components/pay/payment-success";
import type { IDisplayState, IFeedbackSubmission } from "@/interface";
import { formatMoney } from "@/lib";

import { HandoverModes } from "./handover-modes";
import { FeedbackPrompt } from "./feedback-prompt";
import { QrCode } from "./qr-code";

export interface CustomerDisplayViewProps {
  storeName: string;
  state: IDisplayState;
  taxInclusive?: boolean;
  feedback?: { enabled: boolean; served_by: string | null };
  onFeedback?: (body: IFeedbackSubmission) => Promise<void>;
  /** Shown while no sale is in progress, so the screen can offer the shop to browse. */
  idleSlot?: React.ReactNode;
}

function Header({ storeName }: { storeName: string }) {
  const initial = (storeName.trim()[0] ?? "S").toUpperCase();
  return (
    <header className="flex items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-[12px] border-[1.5px] border-ink bg-white font-display text-xl font-extrabold shadow-[3px_3px_0_var(--ink)]">{initial}</span>
      <p className="min-w-0 truncate text-xl font-extrabold">{storeName}</p>
    </header>
  );
}

const DONE_PREFIX = "shikaly_display_done_";

function wasFinished(orderId: string): boolean {
  try {
    return window.localStorage.getItem(`${DONE_PREFIX}${orderId}`) !== null;
  } catch {
    return false;
  }
}

function markFinished(orderId: string): void {
  try {
    window.localStorage.setItem(`${DONE_PREFIX}${orderId}`, String(Date.now()));
  } catch {
    // The thank-you may repeat after a refresh without storage.
  }
}

export function CustomerDisplayView({ storeName, state: liveState, taxInclusive = true, feedback, onFeedback, idleSlot }: CustomerDisplayViewProps) {
  const [stage, setStage] = useState<"thanks" | "rate" | "closed">("thanks");
  const [stageOrder, setStageOrder] = useState<string | null>(null);
  const [splitActive, setSplitActive] = useState(false);
  const [held, setHeld] = useState<IDisplayState | null>(null);

  useEffect(() => {
    if (liveState.phase === "paid") {
      setHeld((current) => (current?.order_id === liveState.order_id ? current : liveState));
    } else if (liveState.phase !== "idle") {
      setHeld(null);
    }
  }, [liveState]);

  const finishedLive = liveState.phase === "paid" && !!liveState.order_id && wasFinished(liveState.order_id);
  const resumeHeld = liveState.phase === "idle" && held !== null && stage !== "closed" && stageOrder === (held.order_id ?? "none");
  const state: IDisplayState = finishedLive ? { phase: "idle" } : resumeHeld && held ? held : liveState;
  const paidOrder = state.phase === "paid" ? (state.order_id ?? "none") : null;
  const canRate = !!feedback?.enabled && !!state.order_id && !!onFeedback;

  const close = () => {
    if (paidOrder && paidOrder !== "none") markFinished(paidOrder);
    setStage("closed");
  };

  useEffect(() => {
    if (paidOrder === null) {
      setStageOrder(null);
      return;
    }
    if (paidOrder !== stageOrder) {
      setStageOrder(paidOrder);
      setStage("thanks");
      return;
    }
    if (stage !== "thanks") return;
    const timer = window.setTimeout(() => {
      if (canRate) setStage("rate");
      else close();
    }, 3500);
    return () => window.clearTimeout(timer);
    // close only reads paidOrder, which is already a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paidOrder, stageOrder, stage, canRate]);

  const currency = state.currency ?? "GHS";
  const lines = state.lines ?? [];
  const total = state.totals?.total_minor ?? 0;
  const money = (minor: number) => formatMoney(minor, currency);

  if (state.phase === "idle" || (state.phase === "paid" && stage === "closed")) {
    if (idleSlot) return <>{idleSlot}</>;
    return (
      <div className="flex min-h-dvh flex-col gap-8 p-8 sm:p-12">
        <Header storeName={storeName} />
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <span className="grid size-24 place-items-center rounded-full border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)]">
            <ShoppingBasket className="size-12 text-ember" aria-hidden="true" />
          </span>
          <h1 className="text-balance text-4xl font-extrabold tracking-tight sm:text-6xl">Welcome to {storeName}</h1>
          <p className="text-lg text-stone">Your items will show here as they are scanned.</p>
        </div>
      </div>
    );
  }

  if (state.phase === "paid") {
    return (
      <div className="flex min-h-dvh flex-col gap-8 p-8 sm:p-12">
        <Header storeName={storeName} />
        <div className="flex flex-1 items-center justify-center">
          {stage === "rate" && onFeedback ? (
            <FeedbackPrompt servedBy={feedback?.served_by ?? null} onSubmit={onFeedback} onDone={close} />
          ) : (
            <PaymentSuccess title="Thank you!" message={state.message ?? `Your payment of ${money(total)} is complete.`} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <section className="flex min-w-0 flex-col gap-6 p-8 sm:p-12" aria-label="Your items">
        <Header storeName={storeName} />
        <ul className="flex flex-1 flex-col gap-2.5 overflow-y-auto">
          {lines.map((line, index) => (
            <li key={`${line.name}-${index}`} className="flex items-center justify-between gap-4 rounded-[12px] border-[1.5px] border-border bg-white px-4 py-3.5 text-lg dark:bg-card">
              <span className="min-w-0 flex-1 truncate">
                <span className="font-bold tabular-nums">{line.quantity}×</span> {line.name}
              </span>
              <span className="shrink-0 font-bold tabular-nums">{money(line.total_minor)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex min-h-0 min-w-0 flex-col justify-start gap-5 overflow-y-auto border-t-[1.5px] border-border bg-sand/60 p-8 sm:p-10 lg:max-h-dvh lg:justify-center lg:border-t-0 lg:border-l-[1.5px] dark:bg-muted/20" aria-label="Total">
        <div className="min-w-0 rounded-[12px] border-[1.5px] border-ink bg-charcoal px-6 py-6 text-white shadow-[3px_3px_0_var(--ink)]">
          <p className="text-base text-white/70">{state.phase === "paying" ? "Amount to pay" : "Total"}</p>
          <p className={`mt-1 block min-w-0 max-w-full truncate font-display font-extrabold tracking-tight tabular-nums ${state.handover ? "text-5xl" : "text-6xl"}`}>{money(total)}</p>
        </div>
        <dl className="flex flex-col gap-2 text-lg">
          {state.totals?.subtotal_minor !== undefined && (
            <div className="flex justify-between gap-4">
              <dt className="text-stone">Subtotal</dt>
              <dd className="font-semibold tabular-nums">{money(state.totals.subtotal_minor)}</dd>
            </div>
          )}
          {(state.totals?.discount_minor ?? 0) > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-stone">Discount</dt>
              <dd className="font-semibold tabular-nums">-{money(state.totals?.discount_minor ?? 0)}</dd>
            </div>
          )}
          {(state.tax_lines ?? []).map((tax) => (
            <div key={`${tax.name}-${tax.rate_bp}`} className="flex justify-between gap-4">
              <dt className="min-w-0 truncate text-stone">
                {tax.name} {tax.rate_bp / 100}%{taxInclusive ? " (included)" : ""}
              </dt>
              <dd className="shrink-0 font-semibold tabular-nums">{money(tax.amount_minor)}</dd>
            </div>
          ))}
        </dl>
        {state.phase === "paying" && state.pay_url && !state.handover && (
          <div className="flex flex-col items-center gap-3 text-center">
            <QrCode value={state.pay_url} label="Scan to pay" size={240} />
            <p className="text-lg font-bold">Scan to pay with card or mobile money</p>
          </div>
        )}
        {state.phase === "paying" && state.pay_url && state.handover && (
          <div className="flex flex-col gap-3" aria-label="How would you like to pay?">
            <p className="text-xl font-extrabold">How would you like to pay?</p>
            {!splitActive && (
              <div className="flex items-center gap-4 rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card">
                <QrCode value={state.pay_url} label="Scan to pay" size={120} />
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-lg font-bold">
                    <QrIcon className="size-5 text-ember" aria-hidden="true" />
                    Scan with your phone
                  </p>
                  <p className="text-sm text-stone">Pay by card or mobile money on your own phone.</p>
                </div>
              </div>
            )}
            {!splitActive && state.pay_path && (
              <button
                type="button"
                onClick={() => window.location.assign(`${state.pay_path}?return=%2Fdisplay`)}
                className="flex items-center gap-4 rounded-[12px] border-[1.5px] border-ink bg-forest p-4 text-left text-white shadow-[3px_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
              >
                <CreditCard className="size-8 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-lg font-bold">Pay on this screen</span>
                  <span className="block text-sm text-white/80">Card or mobile money, right here.</span>
                </span>
              </button>
            )}
            {state.pay_path && <HandoverModes payPath={state.pay_path} currency={currency} onShares={setSplitActive} />}
          </div>
        )}
        {state.phase === "paying" && !state.pay_url && <p className="text-center text-lg font-semibold">Please pay at the till.</p>}
      </section>
    </div>
  );
}
