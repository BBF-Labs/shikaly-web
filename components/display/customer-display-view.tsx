"use client";

import { BadgePercent, CreditCard, LoaderCircle, QrCode as QrIcon, ShoppingBasket, Smartphone, Split } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { PaymentSuccess } from "@/components/pay/payment-success";
import { ProductImage } from "@/components/ui/product-image";
import type { IDisplayCheckoutResult, IDisplayState, IFeedbackSubmission, TDisplayPayMode } from "@/interface";
import { formatMoney, getErrorCode } from "@/lib";
import { useSound } from "@/hooks/use-sound";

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
  /** The ways to pay the store allows on this screen; empty when the customer pays at the till. */
  payModes?: TDisplayPayMode[];
  /** Starts the customer's payment for the cart they can see, without the cashier pressing Pay. */
  onStartCheckout?: (revision: string) => Promise<IDisplayCheckoutResult>;
}

type TPayIntent = "screen" | "scan" | "momo" | "split";

interface IStartedCheckout extends IDisplayCheckoutResult {
  revision: string;
  intent: TPayIntent;
}

const THANKS_MS = 3500;
const THANKS_WITH_RECEIPT_MS = 15000;

const tileClass =
  "flex min-h-16 w-full items-center gap-4 rounded-[1.25rem] p-5 text-left outline-none transition-transform focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97] disabled:opacity-50 motion-reduce:transition-none";

function PayTile({ icon: Icon, title, detail, dark = false, busy, disabled, onClick }: { icon: typeof CreditCard; title: string; detail: string; dark?: boolean; busy: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} aria-busy={busy} className={`${tileClass} ${dark ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-raise)"}`}>
      {busy ? <LoaderCircle className="size-8 shrink-0 animate-spin" aria-hidden="true" /> : <Icon className="size-8 shrink-0" aria-hidden="true" />}
      <span className="min-w-0">
        <span className="block text-xl font-semibold">{title}</span>
        <span className={`block text-base ${dark ? "opacity-80" : "text-(--lp-muted)"}`}>{detail}</span>
      </span>
    </button>
  );
}

function PayMethods({ modes, starting, error, onChoose }: { modes: TDisplayPayMode[]; starting: TPayIntent | null; error: string | null; onChoose: (intent: TPayIntent) => void }) {
  const tile = (intent: TPayIntent, icon: typeof CreditCard, title: string, detail: string, dark = false) => (
    <PayTile key={intent} icon={icon} title={title} detail={detail} dark={dark} busy={starting === intent} disabled={starting !== null} onClick={() => onChoose(intent)} />
  );
  return (
    <div className="flex flex-col gap-3" role="group" aria-label="How would you like to pay?">
      <p className="text-2xl font-semibold">How would you like to pay?</p>
      {modes.includes("pay") && tile("screen", CreditCard, "Pay on this screen", "Card or mobile money, right here.", true)}
      {modes.includes("pay") && tile("scan", QrIcon, "Scan with your phone", "Pay by card or mobile money on your own phone.")}
      {modes.includes("manual_momo") && tile("momo", Smartphone, "Pay with your own MoMo", "Send the money from your phone, then tell the cashier.")}
      {modes.includes("split") && tile("split", Split, "Split the bill", "Share it equally between 2 to 6 people.")}
      {error && (
        <p role="alert" className="text-base font-medium">
          {error}
        </p>
      )}
    </div>
  );
}

function Header({ storeName }: { storeName: string }) {
  const initial = (storeName.trim()[0] ?? "S").toUpperCase();
  return (
    <header className="flex items-center gap-3">
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-(--lp-ember) font-display text-2xl font-semibold text-(--lp-ember-ink)">{initial}</span>
      <p className="min-w-0 truncate text-2xl font-semibold">{storeName}</p>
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

export function CustomerDisplayView({ storeName, state: liveState, taxInclusive = true, feedback, onFeedback, idleSlot, payModes = [], onStartCheckout }: CustomerDisplayViewProps) {
  const [stage, setStage] = useState<"thanks" | "rate" | "closed">("thanks");
  const [stageOrder, setStageOrder] = useState<string | null>(null);
  const [splitActive, setSplitActive] = useState(false);
  const [held, setHeld] = useState<IDisplayState | null>(null);
  const [started, setStarted] = useState<IStartedCheckout | null>(null);
  const [starting, setStarting] = useState<TPayIntent | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const sound = useSound();

  const prevPhase = useRef<string>(liveState.phase);
  const prevItemCount = useRef<number>(liveState.lines?.reduce((sum, l) => sum + l.quantity, 0) ?? 0);

  useEffect(() => {
    if (liveState.phase === "paid" && prevPhase.current !== "paid") {
      sound.play("payment_success");
    }
    const currentItemCount = liveState.lines?.reduce((sum, l) => sum + l.quantity, 0) ?? 0;
    if (liveState.phase === "cart" && currentItemCount > prevItemCount.current) {
      sound.play("item_added");
    }
    prevPhase.current = liveState.phase;
    prevItemCount.current = currentItemCount;
  }, [liveState, sound.play]);

  useEffect(() => {
    if (liveState.phase === "paid") {
      setHeld((current) => (current !== null && current.order_id === liveState.order_id && (current.receipt_url || !liveState.receipt_url) ? current : liveState));
    } else if (liveState.phase !== "idle") {
      setHeld(null);
    }
  }, [liveState]);

  const finishedLive = liveState.phase === "paid" && !!liveState.order_id && wasFinished(liveState.order_id);
  const resumeHeld = liveState.phase === "idle" && held !== null && stage !== "closed" && stageOrder === (held.order_id ?? "none");
  // The customer's own tap starts the payment at once; until the till catches up, the screen shows it from the reply.
  const startedHere = !!started && liveState.phase === "cart" && liveState.cart_revision === started.revision;
  const shown: IDisplayState = startedHere && started ? { ...liveState, phase: "paying", pay_url: started.pay_url, pay_path: started.pay_path, handover: true } : liveState;
  const heldMatches = held !== null && liveState.phase === "paid" && held.order_id === liveState.order_id;
  const state: IDisplayState = finishedLive ? { phase: "idle" } : (resumeHeld || heldMatches) && held ? held : shown;
  const intent = started && state.pay_path === started.pay_path ? started.intent : null;
  const revision = liveState.phase === "cart" ? (liveState.cart_revision ?? null) : null;
  const canChoose = !!onStartCheckout && payModes.length > 0 && revision !== null;

  const choose = async (next: TPayIntent) => {
    if (!onStartCheckout || !revision) return;
    setStarting(next);
    setStartError(null);
    try {
      const result = await onStartCheckout(revision);
      setStarted({ ...result, revision, intent: next });
      if (next === "screen") window.location.assign(`${result.pay_path}?return=%2Fdisplay`);
    } catch (caught) {
      setStartError(getErrorCode(caught) === "DISPLAY_CART_CHANGED" ? "Your items just changed. Check them and choose again." : "We couldn't start your payment. Please pay at the till.");
    } finally {
      setStarting(null);
    }
  };
  const paidOrder = state.phase === "paid" ? (state.order_id ?? "none") : null;
  const canRate = !!feedback?.enabled && !!state.order_id && !!onFeedback;
  const receiptUrl = state.phase === "paid" ? (state.receipt_url ?? null) : null;
  const hasReceipt = receiptUrl !== null;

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
    }, hasReceipt ? THANKS_WITH_RECEIPT_MS : THANKS_MS);
    return () => window.clearTimeout(timer);
    // close only reads paidOrder, which is already a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paidOrder, stageOrder, stage, canRate, hasReceipt]);

  const currency = state.currency ?? "GHS";
  const lines = state.lines ?? [];
  const orderTotal = state.totals?.total_minor ?? 0;
  const serviceFee = state.phase === "paying" ? (state.totals?.service_fee_minor ?? 0) : 0;
  const total = orderTotal + serviceFee;
  const money = (minor: number) => formatMoney(minor, currency);
  const savings = state.totals?.discount_minor ?? 0;

  if (state.phase === "idle" || (state.phase === "paid" && stage === "closed")) {
    if (idleSlot) return <>{idleSlot}</>;
    return (
      <div className="flex min-h-dvh flex-col gap-8 p-8 sm:p-12">
        <Header storeName={storeName} />
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <span className="grid size-28 place-items-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
            <ShoppingBasket className="size-14" aria-hidden="true" />
          </span>
          <h1 className="text-balance text-5xl font-semibold tracking-tight sm:text-7xl">Welcome to {storeName}</h1>
          <p className="text-xl text-(--lp-muted)">Your items will show here as they are scanned.</p>
        </div>
      </div>
    );
  }

  if (state.phase === "paid") {
    return (
      <div className="flex min-h-dvh flex-col gap-8 p-8 sm:p-12">
        <Header storeName={storeName} />
        <div className="flex flex-1 flex-wrap items-center justify-center gap-10">
          {stage === "rate" && onFeedback ? (
            <FeedbackPrompt servedBy={feedback?.served_by ?? null} onSubmit={onFeedback} onDone={close} />
          ) : (
            <>
              <PaymentSuccess title="Thank you!" message={state.message ?? `Your payment of ${money(total)} is complete.`} />
              {receiptUrl && (
                <div className="flex flex-col items-center gap-3 rounded-[1.25rem] bg-(--lp-surface) p-6 text-center motion-safe:starting:opacity-0 motion-safe:transition-opacity motion-safe:duration-300">
                  <QrCode value={receiptUrl} label="Scan for your e-receipt" size={200} />
                  <p className="text-xl font-semibold">Scan for your e-receipt</p>
                  <p className="max-w-56 text-base text-(--lp-muted)">Keep a copy on your phone. No app needed.</p>
                </div>
              )}
            </>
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
            <li key={`${line.name}-${index}`} className="flex items-center gap-4 rounded-[1.25rem] bg-(--lp-surface) p-3 pr-5 text-xl motion-safe:starting:-translate-y-1 motion-safe:starting:opacity-0 motion-safe:transition-[opacity,translate] motion-safe:duration-200">
              <ProductImage src={line.image_url} className="size-16 rounded-[0.875rem]" sizes="64px" />
              <span className="min-w-0 flex-1">
                <span className="block truncate">
                  <span className="font-semibold tabular-nums">{line.quantity}×</span> {line.name}
                </span>
                {(line.discount_minor ?? 0) > 0 && (
                  <span className="mt-1 inline-flex rounded-full bg-(--lp-mint) px-2.5 py-0.5 text-sm font-semibold text-(--lp-mint-ink)">You save {money(line.discount_minor ?? 0)}</span>
                )}
              </span>
              <span className="shrink-0 text-right">
                {(line.discount_minor ?? 0) > 0 && <span className="block text-base text-(--lp-muted) line-through tabular-nums">{money(line.total_minor + (line.discount_minor ?? 0))}</span>}
                <span className="block font-semibold tabular-nums">{money(line.total_minor)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex min-h-0 min-w-0 flex-col justify-start gap-5 overflow-y-auto bg-(--lp-surface) p-8 sm:p-10 lg:max-h-dvh lg:justify-center" aria-label="Total">
        {savings > 0 && (
          <p className="flex items-center gap-3 rounded-[1.25rem] bg-(--lp-mint) px-5 py-4 text-xl font-semibold text-(--lp-mint-ink)">
            <BadgePercent className="size-7 shrink-0" aria-hidden="true" />
            <span className="min-w-0">You&apos;re saving {money(savings)} today</span>
          </p>
        )}
        <div className="min-w-0 rounded-[1.25rem] bg-(--lp-ember) px-7 py-7 text-(--lp-ember-ink)">
          <p className="text-xl opacity-80">{state.phase === "paying" ? "Amount to pay" : "Total"}</p>
          <p className={`mt-1 block min-w-0 max-w-full truncate font-display font-semibold tracking-tight tabular-nums ${state.handover ? "text-6xl" : "text-7xl"}`}>{money(total)}</p>
        </div>
        <dl className="flex flex-col gap-2 text-xl">
          {state.totals?.subtotal_minor !== undefined && (
            <div className="flex justify-between gap-4">
              <dt className="text-(--lp-muted)">Subtotal</dt>
              <dd className="font-semibold tabular-nums">{money(state.totals.subtotal_minor)}</dd>
            </div>
          )}
          {(state.totals?.discount_minor ?? 0) > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-(--lp-muted)">Discount</dt>
              <dd className="font-semibold tabular-nums">-{money(state.totals?.discount_minor ?? 0)}</dd>
            </div>
          )}
          {(state.tax_lines ?? []).map((tax) => (
            <div key={`${tax.name}-${tax.rate_bp}`} className="flex justify-between gap-4">
              <dt className="min-w-0 truncate text-(--lp-muted)">
                {tax.name} {tax.rate_bp / 100}%{taxInclusive ? " (included)" : ""}
              </dt>
              <dd className="shrink-0 font-semibold tabular-nums">{money(tax.amount_minor)}</dd>
            </div>
          ))}
          {serviceFee > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-(--lp-muted)">Service fee</dt>
              <dd className="font-semibold tabular-nums">{money(serviceFee)}</dd>
            </div>
          )}
        </dl>
        {state.phase === "paying" && state.pay_url && !state.handover && (
          <div className="flex flex-col items-center gap-3 text-center">
            <QrCode value={state.pay_url} label="Scan to pay" size={240} />
            <p className="text-xl font-semibold">Scan to pay with card or mobile money</p>
          </div>
        )}
        {state.phase === "paying" && state.pay_url && state.handover && (
          <div className="flex flex-col gap-3" aria-label="How would you like to pay?">
            <p className="text-2xl font-semibold">How would you like to pay?</p>
            {!splitActive && (
              <div className="flex items-center gap-4 rounded-[1.25rem] bg-(--lp-raise) p-4">
                <QrCode value={state.pay_url} label="Scan to pay" size={120} />
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-xl font-semibold">
                    <QrIcon className="size-6" aria-hidden="true" />
                    Scan with your phone
                  </p>
                  <p className="text-base text-(--lp-muted)">Pay by card or mobile money on your own phone.</p>
                </div>
              </div>
            )}
            {!splitActive && state.pay_path && (
              <button
                type="button"
                onClick={() => window.location.assign(`${state.pay_path}?return=%2Fdisplay`)}
                className="flex min-h-16 items-center gap-4 rounded-[1.25rem] bg-(--lp-ink) p-5 text-left text-(--lp-bg) outline-none transition-transform focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97] motion-reduce:transition-none"
              >
                <CreditCard className="size-8 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-xl font-semibold">Pay on this screen</span>
                  <span className="block text-base opacity-80">Card or mobile money, right here.</span>
                </span>
              </button>
            )}
            {state.pay_path && <HandoverModes key={state.pay_path} payPath={state.pay_path} currency={currency} onShares={setSplitActive} initialOpen={intent === "momo" || intent === "split" ? intent : null} />}
          </div>
        )}
        {state.phase === "cart" && canChoose && <PayMethods modes={payModes} starting={starting} error={startError} onChoose={(next) => void choose(next)} />}
        {state.phase === "paying" && !state.pay_url && <p className="text-center text-2xl font-semibold">Please pay at the till.</p>}
      </section>
    </div>
  );
}
