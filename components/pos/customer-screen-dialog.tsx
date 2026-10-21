"use client";

import { MonitorSmartphone } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { IDisplayPairing } from "@/interface";

import { SellDialog } from "./sell-dialog";

export interface CustomerScreenDialogProps {
  open: boolean;
  pairing: IDisplayPairing | null;
  paired: boolean;
  online: boolean;
  busy: boolean;
  error: string | null;
  displayUrl: string;
  onStart: () => void;
  onStop: () => void;
  onClose: () => void;
}

export function CustomerScreenDialog({ open, pairing, paired, online, busy, error, displayUrl, onStart, onStop, onClose }: CustomerScreenDialogProps) {
  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title="Customer screen"
      description="Show customers their items and total on a second screen."
      icon={<MonitorSmartphone className="text-ember" aria-hidden="true" />}
      size="md"
      footer={
        <>
          {pairing && (
            <Button type="button" variant="outline" onClick={onStop} disabled={busy} className="h-12 rounded-[12px]">
              Disconnect
            </Button>
          )}
          <Button type="button" variant={pairing ? "forest" : "accent"} onClick={pairing ? onClose : onStart} pending={busy && !pairing} className="h-12 rounded-[12px]">
            {pairing ? "Done" : "Connect a screen"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {!pairing && (
          <ol className="flex flex-col gap-2 text-sm text-stone">
            <li>1. On the customer's screen or tablet, open <span className="font-semibold text-charcoal dark:text-foreground">{displayUrl}</span>.</li>
            <li>2. Press Connect a screen here to get a 6-digit code.</li>
            <li>3. Type the code on that screen. It follows each sale from then on.</li>
          </ol>
        )}
        {pairing && !paired && (
          <div className="flex flex-col items-center gap-2 rounded-[12px] border-[1.5px] border-border bg-sand/40 p-6 text-center dark:bg-muted/20">
            <p className="text-sm text-stone">Type this code on the customer screen</p>
            <p className="font-mono text-5xl font-extrabold tracking-[0.3em] tabular-nums">{pairing.code}</p>
            <p className="text-xs text-stone">Open {displayUrl}. The code works once and expires in 10 minutes.</p>
          </div>
        )}
        {pairing && paired && (
          <p className="flex items-center gap-2 rounded-[12px] border-[1.5px] border-border bg-white p-4 text-sm font-semibold dark:bg-card">
            <span className={online ? "size-2.5 rounded-full bg-forest" : "size-2.5 rounded-full bg-stone"} aria-hidden="true" />
            {online ? "Customer screen connected" : "Customer screen paired, waiting for it to come online"}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm font-semibold text-alert-ink">
            {error}
          </p>
        )}
      </div>
    </SellDialog>
  );
}
