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
  momoAllowed: boolean;
  splitAllowed: boolean;
  onMomoAllowed: (next: boolean) => void;
  onSplitAllowed: (next: boolean) => void;
  onSend: () => void;
  onTakeBack: () => void;
  onSendAgain: () => void;
  onCancelSale: () => void;
}

export function DisplayControlBar({ online, qrActive, qrHidden, canSend, blockedReason, busy, cancelling, momoAllowed, splitAllowed, onMomoAllowed, onSplitAllowed, onSend, onTakeBack, onSendAgain, onCancelSale }: DisplayControlBarProps) {
  const status = !online
    ? "Customer screen is not responding"
    : qrActive && !qrHidden
      ? "Waiting for the customer to pay on their screen"
      : qrActive
        ? "The customer screen is asking them to pay at the till"
        : "The customer screen is showing this sale";

  return (
    <div role="region" aria-label="Customer screen controls" className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-white px-4 py-2 print:hidden dark:bg-card">
      <p className="flex min-w-0 items-center gap-2 text-sm font-semibold">
        <MonitorSmartphone className="size-4 shrink-0 text-ember" aria-hidden="true" />
        <span className="truncate">{status}</span>
      </p>
      <div className="flex items-center gap-2">
        {!qrActive && (
          <div role="group" aria-label="Also let the customer" className="flex items-center gap-1.5">
            <Button type="button" size="sm" aria-pressed={momoAllowed} variant={momoAllowed ? "forest" : "outline"} onClick={() => onMomoAllowed(!momoAllowed)} className="h-9 rounded-[10px]">
              Own MoMo
            </Button>
            <Button type="button" size="sm" aria-pressed={splitAllowed} variant={splitAllowed ? "forest" : "outline"} onClick={() => onSplitAllowed(!splitAllowed)} className="h-9 rounded-[10px]">
              Split bill
            </Button>
          </div>
        )}
        {!qrActive && (
          <Button type="button" variant="forest" size="sm" disabled={!canSend || busy} title={blockedReason ?? undefined} onClick={onSend} className="h-9 rounded-[10px]">
            <Send className="size-4" aria-hidden="true" />
            Send to customer screen
          </Button>
        )}
        {qrActive && !qrHidden && (
          <Button type="button" variant="outline" size="sm" onClick={onTakeBack} className="h-9 rounded-[10px]">
            <EyeOff className="size-4" aria-hidden="true" />
            Take back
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
