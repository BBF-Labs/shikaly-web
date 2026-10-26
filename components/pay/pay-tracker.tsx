"use client";

import { ArrowLeft, ChevronRight, Download, LockKeyhole, PackageSearch, Search, Smartphone } from "lucide-react";
import { useId, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPayTrackDetail, IPayTrackOrder, IPayTrackStep } from "@/interface";
import { formatMoney, isValidPayLookup, payLinkRoute } from "@/lib";
import { cn } from "@/lib/utils";

import { PayFooter } from "./pay-shell";
import { OrderTimeline } from "./order-timeline";

const STATUS_LABELS: Record<string, string> = {
  paid: "Paid",
  awaiting_payment: "Waiting for payment",
  cancelled: "Cancelled",
};

const SAMPLE_STEPS: IPayTrackStep[] = [
  { key: "placed", title: "Order placed", description: "The store has your order.", state: "done", at: null },
  { key: "link", title: "Payment link sent", description: "A secure link to pay was created for you.", state: "done", at: null },
  { key: "payment", title: "Waiting for your payment", description: "Open the link to pay by card or mobile money.", state: "current", at: null },
  { key: "receipt", title: "Receipt ready", description: "Your receipt is ready to download.", state: "upcoming", at: null },
];

export interface PayTrackerProps {
  submitting: boolean;
  error: string | null;
  orders: IPayTrackOrder[] | null;
  detail: IPayTrackDetail | undefined;
  detailLoading: boolean;
  onSearch: (query: string) => void;
  onSelect: (order: IPayTrackOrder) => void;
  onBack: () => void;
}

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold",
        status === "paid" ? "bg-mint text-mint-ink" : status === "cancelled" ? "bg-alert-soft text-alert-ink" : "bg-(--lp-surface) text-ember",
      )}
    >
      {STATUS_LABELS[status] ?? status.replace(/_/g, " ")}
    </span>
  );
}

function formatPlaced(iso: string | null): string | null {
  return iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null;
}

function BackButton({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <Button type="button" variant="ghost" onClick={onBack} className="-ml-2 h-10 w-fit rounded-full px-3 text-sm font-semibold">
      <ArrowLeft className="size-4" aria-hidden="true" />
      {label}
    </Button>
  );
}

export function PayTracker({ submitting, error, orders, detail, detailLoading, onSearch, onSelect, onBack }: PayTrackerProps) {
  const queryId = useId();
  const [query, setQuery] = useState("");

  if (detail || detailLoading) {
    return (
      <div className="flex flex-1 flex-col gap-4">
        <BackButton label={orders && orders.length > 1 ? "All orders" : "Search again"} onBack={onBack} />
        {detail ? (
          <div className="grid w-full flex-1 overflow-hidden rounded-[1.5rem] border-0 bg-card lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <section aria-label="Order summary" className="flex min-w-0 flex-col justify-center gap-6 bg-(--lp-surface) p-6 sm:p-8 lg:border-r-[1.5px] lg:border-border lg:p-12">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-[1rem] border-0 bg-card font-display text-xl font-semibold">
                  {(detail.store_name.trim()[0] ?? "S").toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-(--lp-muted)">Your order from</p>
                  <h1 className="truncate text-xl font-semibold">{detail.store_name}</h1>
                </div>
              </div>
              <div className="min-w-0 rounded-[1rem] border-0 bg-(--lp-ink) px-5 py-5 text-white">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-white/70">Order total</p>
                  <StatusPill status={detail.status} />
                </div>
                <p className="mt-1 block min-w-0 max-w-full truncate font-display text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                  {formatMoney(detail.total_minor, detail.currency)}
                </p>
              </div>
              <dl className="flex flex-col gap-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-(--lp-muted)">Order</dt>
                  <dd className="font-semibold">{detail.order_ref}</dd>
                </div>
                {formatPlaced(detail.placed_at) && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-(--lp-muted)">Placed</dt>
                    <dd className="font-semibold">{formatPlaced(detail.placed_at)}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section aria-label="Progress" className="flex min-w-0 flex-col justify-center gap-6 p-6 sm:p-8 lg:p-12">
              <div>
                <h2 className="text-lg font-semibold">Where your order is</h2>
                <p className="text-sm text-(--lp-muted)">This page updates by itself.</p>
              </div>
              <OrderTimeline steps={detail.steps} />
              <div className="flex flex-col gap-3 sm:flex-row">
                {detail.pay_token && (
                  <ButtonLink href={payLinkRoute(detail.pay_token)} variant="accent" className="h-12 flex-1 rounded-full">
                    Pay now
                  </ButtonLink>
                )}
                {detail.receipt_url && (
                  <ButtonLink href={detail.receipt_url} variant="forest" className="h-12 flex-1 rounded-full">
                    <Download aria-hidden="true" />
                    Download receipt
                  </ButtonLink>
                )}
              </div>
            </section>
          </div>
        ) : (
          <div className="grid flex-1 place-items-center rounded-[1.5rem] border-0 bg-card p-10" role="status">
            <p className="text-sm text-(--lp-muted)">Loading your order…</p>
          </div>
        )}
        <PayFooter />
      </div>
    );
  }

  if (orders && orders.length > 1) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <BackButton label="Search again" onBack={onBack} />
        <div className="space-y-2">
          <p className="inline-flex rounded-full bg-card px-3.5 py-1.5 text-[13px] font-semibold ring-1 ring-[#E5DFD3] dark:ring-border">{orders.length} orders found</p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Pick an order to track</h1>
        </div>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <li key={order.track.order}>
              <button
                type="button"
                onClick={() => onSelect(order)}
                className="group flex h-full w-full min-w-0 flex-col gap-4 rounded-[1.5rem] border-0 bg-card p-5 text-left transition-[transform,box-shadow] duration-150 hover:-translate-y-1 motion-reduce:transition-none"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-[1rem] border-0 bg-(--lp-surface) font-display text-lg font-semibold">
                    {(order.store_name.trim()[0] ?? "S").toUpperCase()}
                  </span>
                  <StatusPill status={order.status} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-base font-semibold">{order.store_name}</span>
                  <span className="block truncate text-sm text-(--lp-muted)">
                    {order.order_ref}
                    {formatPlaced(order.placed_at) ? ` · ${formatPlaced(order.placed_at)}` : ""}
                  </span>
                </span>
                <span className="mt-auto flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate font-display text-2xl font-semibold tabular-nums">{formatMoney(order.total_minor, order.currency)}</span>
                  <ChevronRight className="size-5 shrink-0 text-(--lp-muted) transition-transform group-.5" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <PayFooter />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-center gap-8">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="space-y-7 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-card px-3.5 py-1.5 text-[13px] font-semibold ring-1 ring-[#E5DFD3] dark:ring-border">
            <PackageSearch className="size-4 text-ember" aria-hidden="true" />
            <span>Order tracking</span>
          </div>
          <h1 className="text-balance text-[40px] font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Where&apos;s your{" "}
            <span className="inline-block -rotate-1 rounded-full bg-[#EA580C] px-5 py-0.5 text-white">order?</span>
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-(--lp-muted) sm:text-lg">
            Type your phone number or your order number to see where it stands, pay for it, or download your receipt.
          </p>

          <form
            className="flex max-w-xl flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (isValidPayLookup({ query })) onSearch(query);
            }}
          >
            <label htmlFor={queryId} className="sr-only">
              Phone number or order number
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-(--lp-muted)" aria-hidden="true" />
                <Input
                  id={queryId}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Phone number or order number"
                  className="h-14 rounded-full pl-12 text-base"
                />
              </div>
              <Button type="submit" variant="forest" pending={submitting} disabled={!isValidPayLookup({ query })} className="h-14 rounded-full px-8 text-base">
                Track order
              </Button>
            </div>
            <RequestErrorBanner error={error ? { title: "No order found", messages: [error] } : null} />
          </form>

          <ul className="flex flex-wrap gap-2 text-[13px] font-semibold">
            <li className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 ring-1 ring-[#E5DFD3] dark:ring-border">
              <Smartphone className="size-3.5 text-ember" aria-hidden="true" />
              The phone we texted your link to
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 ring-1 ring-[#E5DFD3] dark:ring-border">
              <LockKeyhole className="size-3.5 text-ember" aria-hidden="true" />
              Private and secure
            </li>
          </ul>
        </div>

        <div className="hidden lg:col-span-6 lg:block" aria-hidden="true">
          <div className="relative mx-auto max-w-md">
            <div className="absolute inset-x-6 -bottom-4 h-10 rounded-full bg-(--lp-ink)/10 blur-2xl" />
            <div className="relative rotate-1 rounded-[1.75rem] border-0 bg-card p-7">
              <div className="mb-6 flex items-center justify-between">
                <span className="text-sm font-semibold">Order #SH-4F2A</span>
                <span className="rounded-full bg-(--lp-surface) px-3 py-1 text-[11px] font-semibold text-ember">Waiting for payment</span>
              </div>
              <OrderTimeline steps={SAMPLE_STEPS} />
            </div>
          </div>
        </div>
      </div>
      <PayFooter />
    </div>
  );
}
