"use client";

import { Eye, EyeOff, HandCoins, MonitorSmartphone, QrCode } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface DisplayControlBarProps {
  online: boolean;
  qrActive: boolean;
  qrHidden: boolean;
  handover: boolean;
  canShowQr: boolean;
  blockedReason: string | null;
  busy: boolean;
  onShowQr: () => void;
  onHandover: () => void;
  onHideQr: () => void;
  onShowQrAgain: () => void;
}

export function DisplayControlBar({ online, qrActive, qrHidden, handover, canShowQr, blockedReason, busy, onShowQr, onHandover, onHideQr, onShowQrAgain }: DisplayControlBarProps) {
  const status = !online
    ? "Customer screen is not responding"
    : qrActive && !qrHidden
      ? handover
        ? "The customer is choosing how to pay on their screen"
        : "The customer screen is showing the payment QR"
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
          <Button type="button" variant="forest" size="sm" disabled={!canShowQr || busy} title={blockedReason ?? undefined} onClick={onShowQr} className="h-9 rounded-[10px]">
            <QrCode className="size-4" aria-hidden="true" />
            Show payment QR
          </Button>
        )}
        {!qrActive && (
          <Button type="button" variant="outline" size="sm" disabled={!canShowQr || busy} title={blockedReason ?? undefined} onClick={onHandover} className="h-9 rounded-[10px]">
            <HandCoins className="size-4" aria-hidden="true" />
            Let customer choose
          </Button>
        )}
        {qrActive && !qrHidden && (
          <Button type="button" variant="outline" size="sm" onClick={onHideQr} className="h-9 rounded-[10px]">
            <EyeOff className="size-4" aria-hidden="true" />
            {handover ? "Take back" : "Hide QR"}
          </Button>
        )}
        {qrActive && qrHidden && (
          <Button type="button" variant="outline" size="sm" onClick={onShowQrAgain} className="h-9 rounded-[10px]">
            <Eye className="size-4" aria-hidden="true" />
            Show QR again
          </Button>
        )}
      </div>
    </div>
  );
}
