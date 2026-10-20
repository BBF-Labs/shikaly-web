"use client";

import {
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  LoaderCircle,
  RotateCcw,
  Smartphone,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { SellDialog } from "@/components/pos/sell-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  IBillingPaymentDetails,
  IPosPendingPayment,
  ISubscriptionInvoice,
  ISubscriptionPlan,
  TBillingChannel,
} from "@/interface";
import {
  describePendingInstruction,
  formatCountdown,
  formatMoney,
  formatPlanPrice,
  getPlanPrice,
  invoiceKindLabel,
  isPaidUpgrade,
  isValidWalletNumber,
  MOMO_NETWORK_OPTIONS,
  openAuthorizationPage,
  openPaystackInline,
  toPaymentDetails,
  type TBillingPaymentState,
} from "@/lib";
import { cn } from "@/lib/utils";

export interface BillingPaymentDialogProps {
  state: TBillingPaymentState;
  currency: string | null;
  currentPlan: ISubscriptionPlan | undefined;
  secondsLeft: number;
  checking: boolean;
  submitting: boolean;
  error: string | null;
  onSubmitPlan: (plan: ISubscriptionPlan, details: IBillingPaymentDetails) => void;
  onSubmitInvoice: (invoice: ISubscriptionInvoice, details: IBillingPaymentDetails) => void;
  onRetry: () => void;
  onClose: () => void;
  onCheckoutComplete: (invoice: ISubscriptionInvoice, reference: string) => void;
}

const CHANNELS: { value: TBillingChannel; label: string; hint: string }[] = [
  { value: "card", label: "Card", hint: "Pay on a secure card page" },
  { value: "mobile_money", label: "Mobile money", hint: "Approve a prompt on your phone" },
];

function AmountBanner({ label, amount, caption }: { label: string; amount: string; caption: string }) {
  return (
    <div className="rounded-[1.5rem] border-[1.5px] border-ink bg-charcoal px-5 py-4 text-white shadow-[3px_3px_0_var(--ink)]">
      <p className="text-sm text-white/70">{label}</p>
      <p className="font-display text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">{amount}</p>
      <p className="mt-1 text-xs text-white/60">{caption}</p>
    </div>
  );
}

function ChannelPicker({
  onConfirm,
  submitting,
  error,
  confirmLabel,
}: {
  onConfirm: (details: IBillingPaymentDetails) => void;
  submitting: boolean;
  error: string | null;
  confirmLabel: string;
}) {
  const phoneId = useId();
  const [channel, setChannel] = useState<TBillingChannel>("card");
  const [network, setNetwork] = useState<string>(MOMO_NETWORK_OPTIONS[0].value);
  const [phone, setPhone] = useState("");
  const ready = channel === "card" || isValidWalletNumber(phone);

  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="How to pay" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {CHANNELS.map((option) => (
          <Button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={channel === option.value}
            variant={channel === option.value ? "forest" : "outline"}
            onClick={() => setChannel(option.value)}
            className="h-auto flex-col items-start gap-0.5 rounded-[12px] px-4 py-3 text-left"
          >
            <span className="flex items-center gap-2 text-sm font-bold">
              {option.value === "card" ? (
                <CreditCard className="size-4" aria-hidden="true" />
              ) : (
                <Smartphone className="size-4" aria-hidden="true" />
              )}
              {option.label}
            </span>
            <span className="text-xs font-normal opacity-80">{option.hint}</span>
          </Button>
        ))}
      </div>

      {channel === "mobile_money" && (
        <div className="flex flex-col gap-3">
          <div
            role="radiogroup"
            aria-label="Mobile money network"
            className="flex items-center gap-1 rounded-[12px] border-[1.5px] border-border bg-white p-1 dark:bg-card"
          >
            {MOMO_NETWORK_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={network === option.value}
                variant={network === option.value ? "forest" : "ghost"}
                size="sm"
                onClick={() => setNetwork(option.value)}
                className="h-8 flex-1 rounded-[8px] px-3 text-xs font-semibold"
              >
                {option.label}
              </Button>
            ))}
          </div>
          <label htmlFor={phoneId} className="text-sm font-semibold">
            Mobile money number
          </label>
          <Input
            id={phoneId}
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            autoComplete="tel"
            placeholder="e.g. 024 123 4567"
            className="h-12 rounded-[12px] font-mono text-base tracking-wide"
          />
        </div>
      )}

      <RequestErrorBanner error={error ? { title: "We couldn't start the payment", messages: [error] } : null} />

      <Button
        type="button"
        variant="accent"
        pending={submitting}
        disabled={!ready}
        onClick={() => onConfirm(toPaymentDetails({ channel, phone, network }))}
        className="h-12 rounded-[12px]"
      >
        {confirmLabel}
      </Button>
    </div>
  );
}

function WaitingBody({
  invoice,
  payment,
  walletNumber,
  secondsLeft,
  checking,
  expired,
  onCheckoutComplete,
}: {
  invoice: ISubscriptionInvoice;
  payment: IPosPendingPayment;
  walletNumber: string | null;
  secondsLeft: number;
  checking: boolean;
  expired: boolean;
  onCheckoutComplete: (invoice: ISubscriptionInvoice, reference: string) => void;
}) {
  const openedFor = useRef<string | null>(null);
  const url = payment.authorization_url;

  const openCheckout = (checkoutUrl: string) => {
    void openPaystackInline(checkoutUrl, {
      onSuccess: (reference) => onCheckoutComplete(invoice, reference ?? payment.reference),
      onClose: () => undefined,
    }).then((opened) => {
      if (!opened) openAuthorizationPage(checkoutUrl);
    });
  };

  useEffect(() => {
    if (!url || openedFor.current === url) return;
    openedFor.current = url;
    openCheckout(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <AmountBanner
        label="Amount due"
        amount={formatMoney(payment.amount_minor, payment.currency)}
        caption={`Invoice ${invoice.number} · ${invoice.plan_name}`}
      />
      <div className="flex items-start gap-3 rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card">
        {expired ? (
          <Clock className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden="true" />
        ) : (
          <LoaderCircle className="mt-0.5 size-5 shrink-0 animate-spin text-ember motion-reduce:animate-none" aria-hidden="true" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-charcoal dark:text-foreground">
            {expired ? "The payment window has closed" : describePendingInstruction(payment, walletNumber)}
          </p>
          {payment.momo_prompt && !expired && <p className="mt-1 text-sm text-stone">{payment.momo_prompt.message}</p>}
          <p className="mt-1 text-xs text-stone">
            {expired
              ? "Checking with the provider to see if it was paid."
              : `We check every few seconds${checking ? " (checking now)" : ""} and this screen updates when the payment lands.`}
          </p>
        </div>
        {!expired && (
          <span
            role="timer"
            aria-label="Time left to pay"
            className="shrink-0 rounded-md border-[1.5px] border-ink bg-sand px-2 py-1 font-mono text-sm font-bold tabular-nums text-charcoal"
          >
            {formatCountdown(secondsLeft)}
          </span>
        )}
      </div>
      {url && !expired && (
        <Button type="button" variant="outline" onClick={() => openCheckout(url)} className="h-12 w-full rounded-[12px]">
          <ExternalLink className="size-4" aria-hidden="true" />
          Open the payment page
        </Button>
      )}
    </div>
  );
}

export function BillingPaymentDialog({
  state,
  currency,
  currentPlan,
  secondsLeft,
  checking,
  submitting,
  error,
  onSubmitPlan,
  onSubmitInvoice,
  onRetry,
  onClose,
  onCheckoutComplete,
}: BillingPaymentDialogProps) {
  const open = state.phase !== "idle";

  let title = "";
  let description = "";
  let icon = <Clock className="text-ember" aria-hidden="true" />;
  let body: React.ReactNode = null;
  let footer: React.ReactNode = null;

  if (state.phase === "review") {
    const { target } = state;
    if (target.kind === "plan") {
      const { plan } = target;
      const price = getPlanPrice(plan, currency ?? "");
      const priceMinor = price?.price_minor ?? 0;
      const paid = isPaidUpgrade({ target: plan, current: currentPlan, priceMinor });
      const display = formatPlanPrice(plan, currency ?? "");
      title = `Switch to ${plan.name}`;
      description = paid
        ? "Your new plan starts the moment the payment goes through."
        : "No payment is due today. Moving to a lower plan takes effect at the end of this billing period.";
      body = (
        <div className="flex flex-col gap-4">
          <AmountBanner
            label={paid ? "Due today" : "New price"}
            amount={display.display}
            caption={`${plan.name} plan ${display.suffix}`.trim()}
          />
          <dl className="grid grid-cols-3 gap-2 text-center text-xs">
            {[
              ["Branches", plan.branches_limit],
              ["Tills", plan.devices_limit],
              ["Staff seats", plan.entitlements.max_staff ?? "—"],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-[10px] border-[1.5px] border-border bg-white px-2 py-2 dark:bg-card">
                <dd className="font-display text-lg font-extrabold tabular-nums">{value}</dd>
                <dt className="text-stone">{label}</dt>
              </div>
            ))}
          </dl>
          {paid ? (
            <ChannelPicker
              onConfirm={(details) => onSubmitPlan(plan, details)}
              submitting={submitting}
              error={error}
              confirmLabel={`Pay ${display.display} and switch`}
            />
          ) : (
            <>
              <RequestErrorBanner error={error ? { title: "We couldn't change your plan", messages: [error] } : null} />
              <Button
                type="button"
                variant="accent"
                pending={submitting}
                onClick={() => onSubmitPlan(plan, {})}
                className="h-12 rounded-[12px]"
              >
                Confirm plan change
              </Button>
            </>
          )}
        </div>
      );
    } else {
      const { invoice } = target;
      title = `Pay invoice ${invoice.number}`;
      description = `${invoiceKindLabel(invoice.kind)} for the ${invoice.plan_name} plan.`;
      body = (
        <div className="flex flex-col gap-4">
          <AmountBanner
            label="Amount due"
            amount={formatMoney(invoice.amount_minor, invoice.currency)}
            caption={`Invoice ${invoice.number}`}
          />
          <ChannelPicker
            onConfirm={(details) => onSubmitInvoice(invoice, details)}
            submitting={submitting}
            error={error}
            confirmLabel={`Pay ${formatMoney(invoice.amount_minor, invoice.currency)}`}
          />
        </div>
      );
    }
    footer = (
      <Button type="button" variant="outline" onClick={onClose} className="h-12 rounded-[12px]">
        Not now
      </Button>
    );
  } else if (state.phase === "waiting" || state.phase === "expired") {
    title = "Waiting for payment";
    description = "Keep this open until the payment goes through.";
    body = (
      <WaitingBody
        invoice={state.invoice}
        payment={state.payment}
        walletNumber={state.walletNumber}
        secondsLeft={secondsLeft}
        checking={checking}
        expired={state.phase === "expired"}
        onCheckoutComplete={onCheckoutComplete}
      />
    );
    footer = (
      <>
        <Button type="button" variant="outline" onClick={onClose} className="h-12 rounded-[12px]">
          Close and pay later
        </Button>
        {state.phase === "expired" && (
          <Button type="button" variant="accent" onClick={onRetry} className="h-12 rounded-[12px]">
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        )}
      </>
    );
  } else if (state.phase === "failed") {
    title = "Payment didn't go through";
    description = "Nothing was charged. Your plan hasn't changed.";
    icon = <TriangleAlert className="text-ember" aria-hidden="true" />;
    body = (
      <p className="text-sm font-semibold text-charcoal dark:text-foreground">
        {state.reason ?? "The payment was declined or cancelled. You can try again with the same or another way to pay."}
      </p>
    );
    footer = (
      <>
        <Button type="button" variant="outline" onClick={onClose} className="h-12 rounded-[12px]">
          Close
        </Button>
        <Button type="button" variant="accent" onClick={onRetry} className="h-12 rounded-[12px]">
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </>
    );
  } else if (state.phase === "paid") {
    title = "Payment received";
    description = `Invoice ${state.invoice.number} is paid.`;
    icon = <Check className="text-forest" aria-hidden="true" />;
    body = (
      <div className={cn("rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card")}>
        <p className="text-sm font-bold text-charcoal dark:text-foreground">
          You're on the {state.invoice.plan_name} plan.
        </p>
        <p className="mt-1 text-sm text-stone">
          {formatMoney(state.invoice.amount_minor, state.invoice.currency)} paid. New limits are active now.
        </p>
      </div>
    );
    footer = (
      <Button type="button" variant="forest" onClick={onClose} className="h-12 rounded-[12px]">
        Done
      </Button>
    );
  }

  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && state.phase !== "waiting") onClose();
      }}
      hideClose={state.phase === "waiting" || state.phase === "expired"}
      title={title}
      description={description}
      icon={icon}
      size="md"
      footer={footer}
    >
      {body}
    </SellDialog>
  );
}
