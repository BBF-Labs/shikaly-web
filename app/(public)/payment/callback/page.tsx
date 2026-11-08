"use client";

import { CircleAlert, LoaderCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { PaymentSuccess } from "@/components/pay";
import { Button } from "@/components/ui/button";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useSubscriptionInvoicesQuery } from "@/hooks/use-subscriptions";
import {
  findInvoice,
  formatCountdown,
  PAYMENT_CALLBACK_REDIRECT_SECONDS,
  paymentDestinationLabel,
  resolvePaymentDestination,
  useAuthStore,
} from "@/lib";

function PaymentCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const signedIn = hydrated && isAuthenticated;
  const destination = resolvePaymentDestination(
    params.get("redirect"),
    signedIn ? undefined : "/",
  );
  const destinationLabel = paymentDestinationLabel(destination);
  const invoiceId = params.get("invoice");

  const [secondsLeft, setSecondsLeft] = useState(
    PAYMENT_CALLBACK_REDIRECT_SECONDS,
  );
  const invoices = useSubscriptionInvoicesQuery(
    undefined,
    invoiceId && signedIn ? 3000 : false,
    Boolean(invoiceId) && signedIn,
  );
  const invoice = findInvoice(invoices.data, invoiceId);
  const settled =
    invoice?.status === "paid"
      ? "paid"
      : invoice?.status === "failed" || invoice?.status === "void"
        ? "failed"
        : "pending";

  useEffect(() => {
    const timer = window.setInterval(
      () => setSecondsLeft((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (settled !== "paid" && secondsLeft === 0) router.replace(destination);
  }, [settled, secondsLeft, destination, router]);

  if (settled === "paid") {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-5 px-4">
        <PaymentSuccess message="Your payment is confirmed. Thank you.">
          <Button type="button" onClick={() => router.replace(destination)} variant="dark" className="h-14 w-full text-base">
            Continue to {destinationLabel}
          </Button>
        </PaymentSuccess>
      </div>
    );
  }

  const Icon = settled === "failed" ? CircleAlert : LoaderCircle;
  const heading = settled === "failed" ? "Payment did not go through" : "Confirming your payment";
  const message =
    settled === "failed"
      ? (invoice?.failure_reason ?? "The payment did not go through. You can try again.")
      : "We are confirming your payment. This usually takes a few seconds.";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-5 px-4 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)">
        <Icon
          className={
            settled === "pending"
              ? "size-8 animate-spin motion-reduce:animate-none"
              : "size-8"
          }
          aria-hidden="true"
        />
      </span>
      <div className="space-y-1.5" aria-live="polite">
        <h1 className="text-3xl font-semibold tracking-tight">
          {heading}
        </h1>
        <p className="text-base text-(--lp-muted)">{message}</p>
      </div>
      <p
        role="timer"
        className="text-[0.9375rem] font-semibold tabular-nums text-(--lp-ink)"
      >
        Redirecting to {destinationLabel} in {formatCountdown(secondsLeft)}
      </p>
      <Button
        type="button"
        onClick={() => router.replace(destination)}
        variant="dark"
        className="h-14 w-full text-base"
      >
        Go to {destinationLabel} now
      </Button>
    </div>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={null}>
      <PaymentCallback />
    </Suspense>
  );
}
