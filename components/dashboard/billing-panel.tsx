"use client";

import { cn } from "@/lib/utils";
import { chipClass } from "./status-chip";
import {
  Clock,
  Crown,
  FileDown,
  Laptop,
  Receipt,
  RotateCcw,
  Store,
  TriangleAlert,
  Users,
  Warehouse,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PlanCard } from "@/components/landing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import type { IBillingActions } from "@/hooks/use-billing-actions";
import { useDownloadInvoiceMutation } from "@/hooks/use-subscriptions";
import type { ISubscriptionInvoice, TInvoiceStatus } from "@/interface";
import {
  canCancelSubscription,
  canPayInvoice,
  canResumeSubscription,
  describeBillingDates,
  describeRequestError,
  downloadReceiptBlob,
  formatMoney,
  INVOICE_STATUS_FILTERS,
  invoiceKindLabel,
  invoiceStatusLabel,
  invoiceStatusVariant,
  summarizeSubscription,
} from "@/lib";
import { formatDate } from "@/lib/utils";

import { BillingPaymentDialog } from "./billing-payment-dialog";

export interface BillingUsage {
  branches: { current: number; max: number };
  warehouses: { current: number; max: number };
  devices: { current: number; max: number };
  staff: { current: number; max: number };
}

import { AddonsSection } from "./addons-section";

export interface BillingPanelProps {
  billing: IBillingActions;
  usage: BillingUsage;
}

const UNLIMITED_FROM = 9999;

const CHIP_TONES = {
  success: "ok",
  warning: "warn",
  destructive: "danger",
  muted: "neutral",
} as const;

const TONE_VARIANTS = {
  success: "success",
  warning: "warning",
  destructive: "destructive",
  muted: "muted",
} as const;

function UsageGauge({
  icon: Icon,
  label,
  current,
  max,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  current: number;
  max: number;
}) {
  const unlimited = max >= UNLIMITED_FROM;
  const full = !unlimited && current >= max;
  const percent = unlimited ? 0 : Math.min(100, (current / Math.max(max, 1)) * 100);
  return (
    <div className="rounded-[1rem] bg-(--lp-bg) p-4">
      <div className="mb-3 flex items-center justify-between gap-2 text-[0.9375rem]">
        <span className="flex items-center gap-2 font-medium">
          <Icon className="size-4" />
          {label}
        </span>
        <span className="tabular-nums text-(--lp-muted)">
          {current} of {unlimited ? "unlimited" : max}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={unlimited ? undefined : max}
        aria-valuenow={current}
        className="h-2 overflow-hidden rounded-full bg-(--lp-raise)"
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]", full ? "bg-(--lp-ember)" : "bg-(--lp-ink)")}
          style={{ width: `${Math.max(percent, current > 0 ? 6 : 0)}%` }}
        />
      </div>
    </div>
  );
}

function InvoiceRow({
  invoice,
  canManage,
  onPay,
  onDetails,
  onDownload,
  downloading,
}: {
  invoice: ISubscriptionInvoice;
  canManage: boolean;
  onPay: () => void;
  onDetails: () => void;
  onDownload: () => void;
  downloading: boolean;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-[1rem] border-0 bg-card p-4 transition-transform .5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold text-(--lp-ink)">
            {invoice.number}
          </span>
          <Badge variant={invoiceStatusVariant(invoice.status)}>
            {invoiceStatusLabel(invoice.status)}
          </Badge>
        </div>
        <p className="mt-1 text-xs text-(--lp-muted)">
          {invoiceKindLabel(invoice.kind)} · {invoice.plan_name} ·{" "}
          {formatDate(invoice.period_start)} to {formatDate(invoice.period_end)}
        </p>
        {invoice.status === "failed" && invoice.failure_reason && (
          <p className="mt-1 text-xs text-destructive">
            {invoice.failure_reason}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span className="font-mono text-base font-semibold tabular-nums text-(--lp-ink)">
          {formatMoney(invoice.amount_minor, invoice.currency)}
        </span>
        <Button type="button" variant="outline" size="sm" onClick={onDetails}>
          Details
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={downloading}
          onClick={onDownload}
          aria-label={`Download invoice ${invoice.number}`}
        >
          <FileDown className="size-3.5" aria-hidden="true" />
          PDF
        </Button>
        {canManage && canPayInvoice(invoice) && (
          <Button type="button" variant="accent" size="sm" onClick={onPay}>
            Pay now
          </Button>
        )}
      </div>
    </li>
  );
}

function InvoiceDetailDialog({
  invoice,
  onClose,
}: {
  invoice: ISubscriptionInvoice | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={invoice !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        {invoice && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Receipt className="size-5 text-(--lp-ink)" aria-hidden="true" />
                Invoice {invoice.number}
              </DialogTitle>
              <DialogDescription>
                {invoiceKindLabel(invoice.kind)} for the {invoice.plan_name}{" "}
                plan.
              </DialogDescription>
            </DialogHeader>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-(--lp-muted)">Status</dt>
                <dd className="mt-0.5">
                  <Badge variant={invoiceStatusVariant(invoice.status)}>
                    {invoiceStatusLabel(invoice.status)}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-(--lp-muted)">Billing period</dt>
                <dd className="font-semibold">
                  {formatDate(invoice.period_start)} to{" "}
                  {formatDate(invoice.period_end)}
                </dd>
              </div>
              <div>
                <dt className="text-(--lp-muted)">
                  {invoice.paid_at ? "Paid on" : "Due"}
                </dt>
                <dd className="font-semibold">
                  {formatDate(invoice.paid_at ?? invoice.due_at) || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-(--lp-muted)">Payment attempts</dt>
                <dd className="font-semibold tabular-nums">
                  {invoice.payment_attempts}
                </dd>
              </div>
            </dl>
            <ul className="divide-y divide-border rounded-[1rem] border-0">
              {invoice.line_items.map((line, index) => (
                <li
                  key={`${line.description}-${index}`}
                  className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                >
                  <span>{line.description}</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatMoney(line.amount_minor, invoice.currency)}
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-3 bg-(--lp-surface) px-3 py-2 text-sm font-semibold">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(invoice.amount_minor, invoice.currency)}
                </span>
              </li>
            </ul>
            {invoice.failure_reason && (
              <p className="text-xs text-destructive">
                {invoice.failure_reason}
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function BillingPanel({ billing, usage }: BillingPanelProps) {
  const { subscription, plans, currency, canManage } = billing;
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [detail, setDetail] = useState<ISubscriptionInvoice | null>(null);
  const downloadInvoice = useDownloadInvoiceMutation();

  const handleDownloadInvoice = async (invoice: ISubscriptionInvoice) => {
    try {
      const { blob } = await downloadInvoice.mutateAsync(invoice.id);
      downloadReceiptBlob(
        blob,
        `invoice-${invoice.number.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`,
      );
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const summary = subscription ? summarizeSubscription(subscription) : null;
  const effectiveCode =
    subscription?.effective_plan_code ?? subscription?.plan_code;
  const currentPlan = plans.find((plan) => plan.code === effectiveCode);
  const pendingPlan = plans.find(
    (plan) => plan.code === subscription?.pending_downgrade_plan_code,
  );
  const openInvoice = billing.invoices.find((invoice) =>
    canPayInvoice(invoice),
  );

  return (
    <div className="space-y-8 py-2">
      <Card className="rounded-[1.25rem] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 pb-5 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-2xl font-semibold tracking-tight">
                {currentPlan?.name ?? (effectiveCode ? `${effectiveCode.charAt(0).toUpperCase()}${effectiveCode.slice(1)} plan` : "Your plan")}
              </h3>
              {summary && (
                <span className={chipClass(CHIP_TONES[summary.tone])}>{summary.label}</span>
              )}
            </div>
            <p className="mt-1.5 text-[0.9375rem] text-(--lp-muted)">
              {(subscription &&
                describeBillingDates(subscription, formatDate)) ??
                "Pick a plan below to get started."}
            </p>
          </div>
          {canManage && subscription && (
            <div className="flex flex-wrap items-center gap-2">
              {canResumeSubscription(subscription) && (
                <Button
                  type="button"
                  variant="dark"
                  className="h-10 px-4 text-sm"
                  pending={billing.resuming}
                  onClick={billing.resumeSubscription}
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Resume plan
                </Button>
              )}
              {canCancelSubscription(subscription) && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 px-4 text-sm"
                  onClick={() => setConfirmCancel(true)}
                >
                  Cancel plan
                </Button>
              )}
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <UsageGauge icon={Store} label="Branches" {...usage.branches} />
          <UsageGauge icon={Laptop} label="Tills" {...usage.devices} />
          <UsageGauge icon={Users} label="Staff seats" {...usage.staff} />
          <UsageGauge
            icon={Warehouse}
            label="Warehouses"
            {...usage.warehouses}
          />
        </div>
      </Card>

      {subscription?.status === "past_due" && openInvoice && canManage && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-[1rem] border border-destructive/40 bg-destructive/5 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <TriangleAlert
              className="mt-0.5 size-5 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-(--lp-ink)">
                Invoice {openInvoice.number} is unpaid
              </p>
              <p className="text-xs text-(--lp-muted)">
                Pay{" "}
                {formatMoney(openInvoice.amount_minor, openInvoice.currency)}{" "}
                now to keep your {openInvoice.plan_name} plan.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="accent"
            size="sm"
            onClick={() => billing.openInvoice(openInvoice)}
          >
            Pay now
          </Button>
        </div>
      )}

      {subscription?.is_downgrade_pending && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-[1rem] border border-amber-300 bg-amber-50/90 p-4 sm:flex-row sm:items-center dark:border-amber-700/60 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <Clock
              className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
              Your plan changes to{" "}
              <strong>
                {pendingPlan?.name ?? subscription.pending_downgrade_plan_code}
              </strong>{" "}
              on{" "}
              <strong>
                {formatDate(
                  subscription.downgrade_effective_at ??
                    subscription.current_period_end,
                )}
              </strong>
              . You keep everything until then.
            </p>
          </div>
          {canManage && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              pending={billing.cancellingDowngrade}
              onClick={billing.cancelDowngrade}
            >
              Cancel downgrade
            </Button>
          )}
        </div>
      )}

      <section>
        <div className="mb-6">
          <h3 className="flex items-center gap-2 font-heading text-xl font-semibold text-(--lp-ink)">
            <Crown className="size-5 text-(--lp-ink)" aria-hidden="true" />
            Change plan
          </h3>
          <p className="mt-0.5 text-xs text-(--lp-muted)">
            {canManage
              ? "Upgrades are charged now and start straight away. Downgrades start at the end of this period."
              : "Only people who can manage the subscription can change the plan."}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 2xl:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = effectiveCode === plan.code;
            const isPending =
              subscription?.pending_downgrade_plan_code === plan.code;
            return (
              <PlanCard
                key={plan.id}
                plan={plan}
                currency={currency ?? ""}
                isCurrentPlan={isCurrent}
                isPopular={plan.code === "growth"}
                ctaText={
                  isCurrent
                    ? "Current plan"
                    : isPending
                      ? "Downgrade scheduled"
                      : undefined
                }
                onSelectPlan={billing.openPlan}
                disabled={
                  !canManage ||
                  billing.switching ||
                  isCurrent ||
                  isPending ||
                  subscription?.status === "canceled"
                }
              />
            );
          })}
        </div>
      </section>

      <AddonsSection addons={billing.addons} canManage={canManage} pending={billing.buyingAddon} onBuy={billing.buyAddon} />

      <section>
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h3 className="flex items-center gap-2 font-heading text-xl font-semibold text-(--lp-ink)">
              <Receipt className="size-5 text-(--lp-ink)" aria-hidden="true" />
              Invoices
            </h3>
            <p className="mt-0.5 text-xs text-(--lp-muted)">
              Billing history and anything still to pay.
            </p>
          </div>
          <div
            role="group"
            aria-label="Filter invoices"
            className="flex flex-wrap gap-1.5"
          >
            {(
              [null, ...INVOICE_STATUS_FILTERS] as (TInvoiceStatus | null)[]
            ).map((status) => (
              <Button
                key={status ?? "all"}
                type="button"
                size="xs"
                aria-pressed={billing.invoiceFilter === status}
                variant={
                  billing.invoiceFilter === status ? "forest" : "outline"
                }
                onClick={() => billing.setInvoiceFilter(status)}
              >
                {status ? invoiceStatusLabel(status) : "All"}
              </Button>
            ))}
          </div>
        </div>
        {billing.invoicesLoading ? (
          <p className="py-8 text-center text-sm text-(--lp-muted)">
            Loading invoices...
          </p>
        ) : billing.invoices.length === 0 ? (
          <p className="rounded-[1rem] border border-dashed border-border py-8 text-center text-sm text-(--lp-muted)">
            {billing.invoiceFilter
              ? `No ${invoiceStatusLabel(billing.invoiceFilter).toLowerCase()} invoices.`
              : "No invoices yet. They appear when you subscribe or upgrade."}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {billing.invoices.map((invoice) => (
              <InvoiceRow
                key={invoice.id}
                invoice={invoice}
                canManage={canManage}
                onPay={() => billing.openInvoice(invoice)}
                onDetails={() => setDetail(invoice)}
                downloading={
                  downloadInvoice.isPending &&
                  downloadInvoice.variables === invoice.id
                }
                onDownload={() => handleDownloadInvoice(invoice)}
              />
            ))}
          </ul>
        )}
      </section>

      <InvoiceDetailDialog invoice={detail} onClose={() => setDetail(null)} />

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title="Cancel your plan?"
        description={
          subscription?.status === "past_due"
            ? "Your plan is past due, so cancelling ends it straight away."
            : `You keep everything until ${formatDate(subscription?.current_period_end) || "the end of this period"}, then the plan ends. You can resume before then.`
        }
        confirmLabel="Cancel plan"
        cancelLabel="Keep plan"
        variant="destructive"
        isPending={billing.cancelling}
        onConfirm={() => {
          billing.cancelSubscription();
          setConfirmCancel(false);
        }}
      />

      <BillingPaymentDialog
        state={billing.payment}
        currency={currency}
        currentPlan={currentPlan}
        secondsLeft={billing.secondsLeft}
        checking={billing.checking}
        submitting={billing.submitting}
        error={billing.paymentError}
        onSubmitPlan={billing.submitPlan}
        onSubmitInvoice={billing.submitInvoice}
        onRetry={billing.retryPayment}
        onClose={billing.closePayment}
        onCheckoutComplete={billing.completeCheckout}
      />
    </div>
  );
}
