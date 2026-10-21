"use client";

import { ArrowLeft, ChevronRight, Download, PackageSearch } from "lucide-react";
import { useId, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPayTrackDetail, IPayTrackOrder } from "@/interface";
import { formatMoney, isValidPayLookup, payLinkRoute } from "@/lib";
import { cn } from "@/lib/utils";

import { OrderTimeline } from "./order-timeline";
import { PayCard } from "./pay-shell";

const STATUS_LABELS: Record<string, string> = {
  paid: "Paid",
  awaiting_payment: "Waiting for payment",
  cancelled: "Cancelled",
};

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
        "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold",
        status === "paid" ? "bg-mint text-mint-ink" : status === "cancelled" ? "bg-alert-soft text-alert-ink" : "bg-sand text-charcoal dark:bg-muted dark:text-foreground",
      )}
    >
      {STATUS_LABELS[status] ?? status.replace(/_/g, " ")}
    </span>
  );
}

export function PayTracker({ submitting, error, orders, detail, detailLoading, onSearch, onSelect, onBack }: PayTrackerProps) {
  const queryId = useId();
  const [query, setQuery] = useState("");

  if (detail || detailLoading) {
    return (
      <PayCard>
        <Button type="button" variant="ghost" onClick={onBack} className="-ml-2 h-9 w-fit rounded-[10px] px-2 text-sm">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </Button>
        {detail ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold uppercase tracking-wider text-stone">{detail.store_name}</p>
                <h1 className="text-xl font-extrabold">Order {detail.order_ref}</h1>
                <p className="mt-0.5 block min-w-0 truncate font-display text-2xl font-extrabold tabular-nums">{formatMoney(detail.total_minor, detail.currency)}</p>
              </div>
              <StatusPill status={detail.status} />
            </div>
            <OrderTimeline steps={detail.steps} />
            {detail.pay_token && (
              <ButtonLink href={payLinkRoute(detail.pay_token)} variant="accent" className="h-12 w-full rounded-[12px]">
                Pay now
              </ButtonLink>
            )}
            {detail.receipt_url && (
              <ButtonLink href={detail.receipt_url} variant="forest" className="h-12 w-full rounded-[12px]">
                <Download aria-hidden="true" />
                Download receipt
              </ButtonLink>
            )}
          </>
        ) : (
          <p className="text-sm text-stone" role="status">
            Loading your order…
          </p>
        )}
      </PayCard>
    );
  }

  if (orders && orders.length > 1) {
    return (
      <PayCard>
        <Button type="button" variant="ghost" onClick={onBack} className="-ml-2 h-9 w-fit rounded-[10px] px-2 text-sm">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Search again
        </Button>
        <div className="space-y-1">
          <h1 className="text-xl font-extrabold">Your orders</h1>
          <p className="text-sm text-stone">Pick one to see where it stands.</p>
        </div>
        <ul className="flex flex-col gap-2.5">
          {orders.map((order) => (
            <li key={order.track.order}>
              <button
                type="button"
                onClick={() => onSelect(order)}
                className="flex w-full min-w-0 items-center gap-3 rounded-[12px] border-[1.5px] border-border bg-white px-4 py-3 text-left transition-transform hover:-translate-y-0.5 motion-reduce:transition-none dark:bg-card"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{order.store_name}</span>
                  <span className="block truncate text-xs text-stone">
                    {order.order_ref} · {formatMoney(order.total_minor, order.currency)}
                  </span>
                </span>
                <StatusPill status={order.status} />
                <ChevronRight className="size-4 shrink-0 text-stone" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </PayCard>
    );
  }

  return (
    <PayCard>
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="grid size-14 place-items-center rounded-[12px] border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)] dark:bg-card">
          <PackageSearch className="size-7 text-ember" aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold">Track your order</h1>
          <p className="text-sm text-stone">Enter your phone number or your order number.</p>
        </div>
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (isValidPayLookup({ query })) onSearch(query);
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={queryId} className="text-sm font-semibold">
            Phone number or order number
          </label>
          <Input
            id={queryId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            placeholder="e.g. 024 123 4567 or ORD-0042"
            className="h-12 rounded-[12px] text-base"
          />
        </div>
        <RequestErrorBanner error={error ? { title: "We couldn't find that order", messages: [error] } : null} />
        <Button type="submit" variant="forest" pending={submitting} disabled={!isValidPayLookup({ query })} className="h-12 rounded-[12px]">
          Track my order
        </Button>
      </form>
    </PayCard>
  );
}
