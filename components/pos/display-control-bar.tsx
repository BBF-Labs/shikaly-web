"use client";

import { Eye, EyeOff, MonitorSmartphone, Send, X } from "lucide-react";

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
  /** Only given when the store lets customers pay on their screen; the cashier can switch it off for the shift. */
  selfCheckout?: { effective: boolean } | null;
  onToggleSelfCheckout?: (next: boolean) => void;
  onSend: () => void;
  onTakeBack: () => void;
  onSendAgain: () => void;
  onCancelSale: () => void;
}

export function DisplayControlBar({ online, qrActive, qrHidden, canSend, blockedReason, busy, cancelling, hasSale, selfCheckout, onToggleSelfCheckout, onSend, onTakeBack, onSendAgain, onCancelSale }: DisplayControlBarProps) {
  const status = !online
    ? "Customer screen is not responding"
    : qrActive && !qrHidden
      ? "Waiting for the customer to pay on their screen"
      : qrActive
        ? "The customer screen is asking them to pay at the till"
        : hasSale
          ? "The customer is seeing this sale on their screen"
          : "The customer screen is on. Customers can browse and order.";

  return (
    <div role="region" aria-label="Customer screen controls" className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-white px-4 py-2 print:hidden dark:bg-card">
      <p className="flex min-w-0 items-center gap-2 text-sm font-semibold">
        <MonitorSmartphone className="size-4 shrink-0 text-ember" aria-hidden="true" />
        <span className="truncate">{status}</span>
      </p>
      <div className="flex items-center gap-2">
        {selfCheckout && !qrActive && onToggleSelfCheckout && (
          <label className="flex items-center gap-2 text-xs font-semibold">
            Customers can pay on their screen
            <input type="checkbox" role="switch" checked={selfCheckout.effective} onChange={(event) => onToggleSelfCheckout(event.target.checked)} className="size-4 accent-[var(--forest)]" />
          </label>
        )}
        {!qrActive && hasSale && (
          <Button type="button" variant="forest" size="sm" disabled={!canSend || busy} title={blockedReason ?? undefined} onClick={onSend} className="h-9 rounded-[10px]">
            <Send className="size-4" aria-hidden="true" />
            Send to customer screen
          </Button>
        )}
        {qrActive && !qrHidden && (
          <Button type="button" variant="outline" size="sm" onClick={onTakeBack} className="h-9 rounded-[10px]">
            <EyeOff className="size-4" aria-hidden="true" />
            Take payment at the till
          </Button>
        )}
        {qrActive && qrHidden && (
          <Button type="button" variant="outline" size="sm" onClick={onSendAgain} className="h-9 rounded-[10px]">
            <Eye className="size-4" aria-hidden="true" />
            Send again
          </Button>
        )}
        {qrActive && (
          <Button type="button" variant="ghost" size="sm" disabled={cancelling} onClick={onCancelSale} className="h-9 rounded-[10px] text-alert-ink">
            <X className="size-4" aria-hidden="true" />
            Cancel sale
          </Button>
        )}
      </div>
    </div>
  );
}
