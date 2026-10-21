"use client";

import { useQueryClient } from "@tanstack/react-query";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useAuthoritiesQuery } from "@/hooks/use-profile";
import {
  useCancelSubscriptionDowngradeMutation,
  useCancelSubscriptionMutation,
  useChangeSubscriptionPlanMutation,
  useCurrentSubscriptionPlanQuery,
  usePayInvoiceMutation,
  usePurchaseSubscriptionAddonMutation,
  useSubscriptionAddonsQuery,
  useResumeSubscriptionMutation,
  useSubscriptionInvoicesQuery,
  useSubscriptionPlansQuery,
} from "@/hooks/use-subscriptions";
import { useCurrentMembership } from "@/hooks/use-tenancy";
import type {
  IBillingPaymentDetails,
  ICurrentSubscription,
  IPosPendingPayment,
  ISubscriptionAddon,
  ISubscriptionInvoice,
  ISubscriptionPlan,
  TInvoiceStatus,
} from "@/interface";
import {
  BILLING_POLL_MS,
  billingPaymentReducer,
  can,
  describeChangeOutcome,
  buildPaymentCallbackUrl,
  describeSubscriptionError,
  findInvoice,
  hasExpired,
  IDLE_BILLING_PAYMENT,
  INVOICE_STATUS_FILTERS,
  isAwaitingBillingPayment,
  normalizeWalletNumber,
  queryKeys,
  secondsUntil,
  SUBSCRIPTIONS_MANAGE_PERMISSION,
  useScopeStore,
  type TBillingPaymentState,
} from "@/lib";

const TICK_MS = 1000;

export interface IBillingActions {
  completeCheckout: (invoice: ISubscriptionInvoice, reference: string) => void;
  currency: string | null;
  canManage: boolean;
  subscription: ICurrentSubscription | null;
  plans: ISubscriptionPlan[];
  isLoading: boolean;
  invoices: ISubscriptionInvoice[];
  invoicesLoading: boolean;
  invoiceFilter: TInvoiceStatus | null;
  setInvoiceFilter: (status: TInvoiceStatus | null) => void;
  payment: TBillingPaymentState;
  secondsLeft: number;
  checking: boolean;
  submitting: boolean;
  paymentError: string | null;
  switching: boolean;
  openPlan: (plan: ISubscriptionPlan) => void;
  openInvoice: (invoice: ISubscriptionInvoice) => void;
  submitPlan: (plan: ISubscriptionPlan, details: IBillingPaymentDetails) => void;
  submitInvoice: (invoice: ISubscriptionInvoice, details: IBillingPaymentDetails) => void;
  retryPayment: () => void;
  closePayment: () => void;
  cancelling: boolean;
  resuming: boolean;
  cancelSubscription: () => void;
  resumeSubscription: () => void;
  cancelDowngrade: () => void;
  cancellingDowngrade: boolean;
  addons: ISubscriptionAddon[];
  buyAddon: (code: string, quantity: number) => void;
  buyingAddon: boolean;
}

export function useBillingActions(): IBillingActions {
  const queryClient = useQueryClient();
  const router = useRouter();
  const businessId = useScopeStore((state) => state.businessId);
  const { membership } = useCurrentMembership();
  const authorities = useAuthoritiesQuery(businessId || undefined, !!businessId);
  const canManage = can(authorities.data, SUBSCRIPTIONS_MANAGE_PERMISSION);

  const plansQuery = useSubscriptionPlansQuery();
  const subscriptionQuery = useCurrentSubscriptionPlanQuery(businessId || undefined);

  const [invoiceFilter, setInvoiceFilter] = useQueryState("invoice_status", parseAsStringLiteral(INVOICE_STATUS_FILTERS));
  const [payment, dispatch] = useReducer(billingPaymentReducer, IDLE_BILLING_PAYMENT);
  const [now, setNow] = useState(() => Date.now());
  const awaiting = isAwaitingBillingPayment(payment);

  const invoicesQuery = useSubscriptionInvoicesQuery(invoiceFilter ?? undefined);
  const watchQuery = useSubscriptionInvoicesQuery(undefined, awaiting ? BILLING_POLL_MS : false);
  const watchedInvoice = findInvoice(
    watchQuery.data,
    payment.phase === "waiting" || payment.phase === "expired" ? payment.invoice.id : null,
  );

  const addonsQuery = useSubscriptionAddonsQuery();
  const purchaseAddon = usePurchaseSubscriptionAddonMutation();
  const changePlan = useChangeSubscriptionPlanMutation();
  const payInvoice = usePayInvoiceMutation();
  const cancel = useCancelSubscriptionMutation();
  const resume = useResumeSubscriptionMutation();
  const cancelDowngradeMutation = useCancelSubscriptionDowngradeMutation();

  useEffect(() => {
    if (watchedInvoice) dispatch({ type: "synced", invoice: watchedInvoice });
  }, [watchedInvoice]);

  useEffect(() => {
    if (payment.phase !== "waiting") return;
    const timer = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(timer);
  }, [payment.phase]);

  const expiresAt = payment.phase === "waiting" ? payment.payment.expires_at : null;
  useEffect(() => {
    if (hasExpired(expiresAt, now)) dispatch({ type: "expired" });
  }, [expiresAt, now]);

  const paidInvoiceId = payment.phase === "paid" ? payment.invoice.id : null;
  useEffect(() => {
    if (!paidInvoiceId) return;
    void queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.all });
    toast.success("Payment received. Your plan is up to date.");
  }, [paidInvoiceId, queryClient]);

  const beginWaiting = useCallback(
    (invoice: ISubscriptionInvoice, charge: IPosPendingPayment, details: IBillingPaymentDetails) => {
      setNow(Date.now());
      dispatch({
        type: "started",
        invoice,
        payment: charge,
        walletNumber: details.customer_phone ? normalizeWalletNumber(details.customer_phone) : null,
      });
    },
    [],
  );

  const submitPlan = useCallback(
    (plan: ISubscriptionPlan, details: IBillingPaymentDetails) => {
      changePlan.mutate(
        { plan_code: plan.code, ...details },
        {
          onSuccess: (result) => {
            if (result.kind === "payment_required") {
              beginWaiting(result.invoice, result.payment, details);
              return;
            }
            dispatch({ type: "close" });
            toast.success(describeChangeOutcome(result, plan.name));
          },
        },
      );
    },
    [changePlan, beginWaiting],
  );

  const submitInvoice = useCallback(
    (invoice: ISubscriptionInvoice, details: IBillingPaymentDetails) => {
      payInvoice.mutate(
        { invoiceId: invoice.id, ...details },
        { onSuccess: (result) => beginWaiting(result.invoice, result.payment, details) },
      );
    },
    [payInvoice, beginWaiting],
  );

  const reportError = useCallback((error: unknown) => toast.error(describeSubscriptionError(error)), []);

  const paymentError = changePlan.isError
    ? describeSubscriptionError(changePlan.error)
    : payInvoice.isError
      ? describeSubscriptionError(payInvoice.error)
      : null;

  const resetMutations = useCallback(() => {
    changePlan.reset();
    payInvoice.reset();
  }, [changePlan, payInvoice]);

  const plans = useMemo(() => plansQuery.data ?? [], [plansQuery.data]);

  const completeCheckout = useCallback(
    (invoice: ISubscriptionInvoice, reference: string) => {
      router.push(buildPaymentCallbackUrl({ invoiceId: invoice.id, reference }));
    },
    [router],
  );

  return {
    completeCheckout,
    currency: membership?.currency ?? null,
    canManage,
    subscription: subscriptionQuery.data ?? null,
    plans,
    isLoading: plansQuery.isLoading || subscriptionQuery.isLoading,
    invoices: invoicesQuery.data ?? [],
    invoicesLoading: invoicesQuery.isLoading,
    invoiceFilter,
    setInvoiceFilter: (status) => void setInvoiceFilter(status),
    payment,
    secondsLeft: secondsUntil(payment.phase === "waiting" ? payment.payment.expires_at : null, now),
    checking: watchQuery.isFetching,
    submitting: changePlan.isPending || payInvoice.isPending,
    paymentError,
    switching: changePlan.isPending,
    openPlan: (plan) => {
      resetMutations();
      dispatch({ type: "open", target: { kind: "plan", plan } });
    },
    openInvoice: (invoice) => {
      resetMutations();
      dispatch({ type: "open", target: { kind: "invoice", invoice } });
    },
    submitPlan,
    submitInvoice,
    retryPayment: () => {
      resetMutations();
      dispatch({ type: "retry" });
    },
    closePayment: () => {
      resetMutations();
      dispatch({ type: "close" });
    },
    cancelling: cancel.isPending,
    resuming: resume.isPending,
    cancelSubscription: () =>
      cancel.mutate(undefined, {
        onSuccess: (result) => toast.success(result.message),
        onError: reportError,
      }),
    resumeSubscription: () =>
      resume.mutate(undefined, {
        onSuccess: (result) => toast.success(result.message),
        onError: reportError,
      }),
    cancelDowngrade: () =>
      cancelDowngradeMutation.mutate(undefined, {
        onSuccess: () => toast.success("Scheduled plan downgrade has been cancelled."),
        onError: reportError,
      }),
    cancellingDowngrade: cancelDowngradeMutation.isPending,
    addons: addonsQuery.data ?? [],
    buyingAddon: purchaseAddon.isPending,
    buyAddon: (code, quantity) =>
      purchaseAddon.mutate(
        { addon_code: code, quantity },
        {
          onSuccess: (invoice) => {
            resetMutations();
            dispatch({ type: "open", target: { kind: "invoice", invoice } });
          },
          onError: reportError,
        },
      ),
  };
}
