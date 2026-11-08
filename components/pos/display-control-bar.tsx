"use client";

import { Eye, EyeOff, LoaderCircle, MonitorSmartphone, Send, X } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface DisplayControlBarProps {
  online: boolean;
  qrActive: boolean;
  qrHidden: boolean;
  canSend: boolean;
  blockedReason: string | null;
  busy: boolean;
  cancelling: boolean;
  hasSale: boolean;
  /** The customer tapped a way to pay on their screen: the sale is locked until they finish or the cashier stops it. */
  customerPaying?: boolean;
  onStopCustomerPayment?: () => void;
  /** Only given when the store lets customers pay on their screen; the cashier can switch it off for the shift. */
  selfCheckout?: { effective: boolean } | null;
  onToggleSelfCheckout?: (next: boolean) => void;
  onSend: () => void;
  onTakeBack: () => void;
  onSendAgain: () => void;
  onCancelSale: () => void;
}

export function DisplayControlBar({ online, qrActive, qrHidden, canSend, blockedReason, busy, cancelling, hasSale, customerPaying = false, onStopCustomerPayment, selfCheckout, onToggleSelfCheckout, onSend, onTakeBack, onSendAgain, onCancelSale }: DisplayControlBarProps) {
  const status = !online
    ? "Customer screen is not responding"
    : customerPaying
      ? "Customer is paying on their screen. The sale is locked."
      : qrActive && !qrHidden
      ? "Waiting for the customer to pay on their screen"
      : qrActive
        ? "The customer screen is asking them to pay at the till"
        : hasSale && selfCheckout?.effective
          ? "The customer can choose how to pay on their screen"
          : hasSale
            ? "The customer is seeing this sale on their screen"
          : "The customer screen is on. Customers can browse and order.";

  return (
    <div role="region" aria-label="Customer screen controls" className="flex shrink-0 flex-wrap items-center justify-between gap-2 bg-(--lp-surface) px-4 py-2 print:hidden">
      <p className="flex min-w-0 items-center gap-2 text-sm font-semibold">
        <MonitorSmartphone className="size-4 shrink-0 text-(--lp-ink)" aria-hidden="true" />
        <span className="truncate">{status}</span>
      </p>
      <div className="flex items-center gap-2">
        {selfCheckout && !qrActive && onToggleSelfCheckout && (
          <label className="flex items-center gap-2 text-sm font-semibold">
            Customers can pay on their screen
            <input type="checkbox" role="switch" checked={selfCheckout.effective} onChange={(event) => onToggleSelfCheckout(event.target.checked)} className="size-4 accent-(--lp-ink)" />
          </label>
        )}
        {!qrActive && hasSale && !selfCheckout?.effective && (
          <Button type="button" variant="dark" size="sm" disabled={!canSend || busy} title={blockedReason ?? undefined} onClick={onSend} className="h-12 rounded-full">
            <Send className="size-4" aria-hidden="true" />
            Send to customer screen
          </Button>
        )}
        {customerPaying && onStopCustomerPayment && (
          <Button type="button" variant="outline" size="sm" disabled={cancelling} onClick={onStopCustomerPayment} className="h-12 rounded-full">
            {cancelling ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
            Stop their payment
          </Button>
        )}
        {qrActive && !qrHidden && !customerPaying && (
          <Button type="button" variant="outline" size="sm" onClick={onTakeBack} className="h-12 rounded-full">
            <EyeOff className="size-4" aria-hidden="true" />
            Take payment at the till
          </Button>
        )}
        {qrActive && qrHidden && !customerPaying && (
          <Button type="button" variant="outline" size="sm" onClick={onSendAgain} className="h-12 rounded-full">
            <Eye className="size-4" aria-hidden="true" />
            Send again
          </Button>
        )}
        {qrActive && !customerPaying && (
          <Button type="button" variant="ghost" size="sm" disabled={cancelling} onClick={onCancelSale} className="h-12 rounded-full text-alert-ink">
            <X className="size-4" aria-hidden="true" />
            Cancel sale
          </Button>
        )}
      </div>
    </div>
  );
}
