"use client";

import { Check, Clock, CreditCard, ExternalLink, LoaderCircle, RotateCcw, Smartphone, TriangleAlert, Wallet } from "lucide-react";
import { useEffect, useRef } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import type { IPosPayment, IPosPendingPayment, IPosSale } from "@/interface";
import {
  describePaymentMethod,
  describePendingInstruction,
  formatCountdown,
  openAuthorizationPage,
  pendingPaymentLegs,
  type TPendingPaymentState,
} from "@/lib";
import { cn } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";

export interface PendingPaymentDialogProps {
  state: TPendingPaymentState;
  secondsLeft: number;
  walletNumber: string | null;
  socketConnected: boolean;
  refreshing: boolean;
  cancelling: boolean;
  cancelError: string | null;
  onCancel: () => void;
  onTryAnotherTender: () => void;
  onBackToCart: () => void;
}

const FAILED_FALLBACK = "The payment didn't go through. The cart is untouched, so you can try another way to pay.";

function LegRow({ leg, label, amount }: { leg: IPosPayment; label: string; amount: string }) {
  const settled = leg.status !== "pending";
  return (
    <li className="flex items-center justify-between gap-3 rounded-full bg-(--lp-surface) px-3 py-2 text-sm">
      <span className="flex items-center gap-2 font-semibold text-(--lp-ink)">
        {leg.method === "cash" ? (
          <Wallet className="size-4 text-(--lp-ink)" aria-hidden="true" />
        ) : leg.method === "paystack_mobile_money" || leg.method === "mobile_money_manual" || leg.method === "momo" ? (
          <Smartphone className="size-4 text-(--lp-ink)" aria-hidden="true" />
        ) : (
          <CreditCard className="size-4 text-(--lp-ink)" aria-hidden="true" />
        )}
        {label}
      </span>
      <span className="flex items-center gap-2">
        <span className="font-semibold tabular-nums text-(--lp-ink)">{amount}</span>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-sm font-semibold",
            settled
              ? "bg-(--lp-ink)/10 text-(--lp-ink)"
              : "bg-(--lp-raise) text-(--lp-muted)",
          )}
        >
          {settled ? <Check className="size-3" aria-hidden="true" /> : <Clock className="size-3" aria-hidden="true" />}
          {settled ? "Received" : "Waiting"}
        </span>
      </span>
    </li>
  );
}

function PendingBody({
  order,
  payment,
  secondsLeft,
  walletNumber,
  socketConnected,
  refreshing,
  expired,
}: {
  order: IPosSale;
  payment: IPosPendingPayment;
  secondsLeft: number;
  walletNumber: string | null;
  socketConnected: boolean;
  refreshing: boolean;
  expired: boolean;
}) {
  const { format } = useBusinessCurrency();
  const openedFor = useRef<string | null>(null);
  const url = payment.authorization_url;

  useEffect(() => {
    if (!url || openedFor.current === url) return;
    openedFor.current = url;
    openAuthorizationPage(url);
  }, [url]);

  const legs = order.payments;
  const { recorded } = pendingPaymentLegs(order);
  const serviceFee = payment.fee_bearer === "customer" ? (payment.service_fee_minor ?? 0) : 0;

  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <div className="rounded-[1.25rem] bg-(--lp-ember) px-5 py-4 text-(--lp-ember-ink)">
        <p className="text-sm text-(--lp-ember-ink)/70">{recorded.length > 0 ? "Still to collect" : "Amount due"}</p>
        <p className="block min-w-0 max-w-full truncate text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
          {format(payment.amount_minor)}
        </p>
        <p className="mt-1 text-sm text-(--lp-ember-ink)/70">Sale #{order.order_number}</p>
        {serviceFee > 0 && (
          <dl className="mt-3 flex flex-col gap-1 border-t border-(--lp-ember-ink)/20 pt-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-(--lp-ember-ink)/70">Service fee</dt>
              <dd className="font-semibold tabular-nums">{format(serviceFee)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-(--lp-ember-ink)/70">Customer pays</dt>
              <dd className="font-semibold tabular-nums">{format(payment.charged_minor ?? payment.amount_minor + serviceFee)}</dd>
            </div>
          </dl>
        )}
      </div>

      {legs.length > 1 && (
        <ul className="flex flex-col gap-1.5" aria-label="Payment parts">
          {legs.map((leg, index) => (
            <LegRow
              key={`${leg.method}-${index}`}
              leg={leg}
              label={describePaymentMethod(leg.method)}
              amount={format(leg.amount_minor)}
            />
          ))}
        </ul>
      )}

      <div className="flex items-start gap-3 rounded-[1.25rem] bg-(--lp-surface) p-4">
        {expired ? (
          <Clock className="mt-0.5 size-5 shrink-0 text-(--lp-ink)" aria-hidden="true" />
        ) : (
          <LoaderCircle className="mt-0.5 size-5 shrink-0 animate-spin text-(--lp-ink) motion-reduce:animate-none" aria-hidden="true" />
        )}
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 break-words text-sm font-semibold text-(--lp-ink)">
            {expired ? "The payment window has closed" : describePendingInstruction(payment, walletNumber)}
          </p>
          {payment.momo_prompt && !expired && (
            <p className="mt-1 line-clamp-2 break-words text-sm text-(--lp-muted)" title={payment.momo_prompt.message}>{payment.momo_prompt.message}</p>
          )}
          <p className="mt-1 text-sm text-(--lp-muted)">
            {expired
              ? "Checking with the provider to see if it was paid."
              : socketConnected
                ? "This screen updates the moment the payment lands."
                : `Live updates are off, so we check every few seconds${refreshing ? " (checking now)" : ""}.`}
          </p>
        </div>
        {!expired && (
          <span
            role="timer"
            aria-label="Time left to pay"
            className="shrink-0 rounded-[1.25rem] bg-(--lp-surface) px-2 py-1 font-mono text-sm font-semibold tabular-nums text-(--lp-ink)"
          >
            {formatCountdown(secondsLeft)}
          </span>
        )}
      </div>

      {url && !expired && (
        <Button
          type="button"
          variant="outline"
          onClick={() => openAuthorizationPage(url)}
          className="h-12 w-full rounded-full"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
          Open the payment page
        </Button>
      )}
    </div>
  );
}

export function PendingPaymentDialog({
  state,
  secondsLeft,
  walletNumber,
  socketConnected,
  refreshing,
  cancelling,
  cancelError,
  onCancel,
  onTryAnotherTender,
  onBackToCart,
}: PendingPaymentDialogProps) {
  const open = state.phase === "waiting" || state.phase === "expired" || state.phase === "failed";
  const failed = state.phase === "failed";

  return (
    <SellDialog
      open={open}
      onOpenChange={() => undefined}
      hideClose
      title={failed ? "Payment didn't go through" : "Waiting for payment"}
      description={failed ? "Nothing was charged to the sale. The cart is kept." : "Keep this open until the customer has paid."}
      icon={failed ? <TriangleAlert className="text-(--lp-ink)" aria-hidden="true" /> : <Clock className="text-(--lp-ink)" aria-hidden="true" />}
      size="md"
      footer={
        failed ? (
          <>
            <Button type="button" variant="outline" onClick={onBackToCart} className="h-12 rounded-full">
              Back to cart
            </Button>
            <Button type="button" variant="accent" onClick={onTryAnotherTender} className="h-12 rounded-full">
              <RotateCcw className="size-4" aria-hidden="true" />
              Try another tender
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant={state.phase === "expired" ? "accent" : "outline"}
            pending={cancelling}
            onClick={onCancel}
            className="h-12 rounded-full"
          >
            {state.phase === "expired" ? "Check again" : "Cancel payment"}
          </Button>
        )
      }
    >
      {state.phase === "failed" ? (
        <p className="text-sm font-semibold text-(--lp-ink)">{state.reason ?? FAILED_FALLBACK}</p>
      ) : state.phase === "waiting" || state.phase === "expired" ? (
        <div className="flex flex-col gap-3">
          <PendingBody
            order={state.order}
            payment={state.payment}
            secondsLeft={secondsLeft}
            walletNumber={walletNumber}
            socketConnected={socketConnected}
            refreshing={refreshing}
            expired={state.phase === "expired"}
          />
          <RequestErrorBanner
            error={cancelError ? { title: "We couldn't cancel the payment", messages: [cancelError] } : null}
          />
        </div>
      ) : null}
    </SellDialog>
  );
}
