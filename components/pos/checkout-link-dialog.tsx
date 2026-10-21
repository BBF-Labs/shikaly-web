"use client";

import { Check, Clock, Copy, Link2, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TPayLinkStatus } from "@/interface";

import { SellDialog } from "./sell-dialog";

export interface CheckoutLinkDialogProps {
  url: string;
  amountLabel: string;
  textedTo: string | null;
  status: TPayLinkStatus;
  cancelling: boolean;
  onCancel: () => void;
  onClose: () => void;
}

export function CheckoutLinkDialog({ url, amountLabel, textedTo, status, cancelling, onCancel, onClose }: CheckoutLinkDialogProps) {
  const [copied, setCopied] = useState(false);
  const settledBad = status === "failed" || status === "expired";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <SellDialog
      open
      onOpenChange={() => undefined}
      hideClose
      title={settledBad ? "The link wasn't paid" : "Waiting for the customer"}
      description={settledBad ? "Nothing was charged. The sale is kept so you can try again." : "Share the link. This screen updates when they pay."}
      icon={settledBad ? <TriangleAlert className="text-ember" aria-hidden="true" /> : <Link2 className="text-ember" aria-hidden="true" />}
      size="md"
      footer={
        <>
          <Button type="button" variant="outline" onClick={settledBad ? onClose : onCancel} disabled={cancelling} className="h-12 rounded-[12px]">
            {settledBad ? "Back to cart" : "Cancel sale"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4" aria-live="polite">
        <div className="min-w-0 rounded-[12px] border-[1.5px] border-ink bg-charcoal px-5 py-4 text-white shadow-[3px_3px_0_var(--ink)]">
          <p className="text-sm text-white/70">Amount due</p>
          <p className="block min-w-0 max-w-full truncate font-display text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">{amountLabel}</p>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="checkout-link-url" className="text-sm font-semibold">
            Checkout link
          </label>
          <div className="flex items-center gap-2">
            <Input id="checkout-link-url" readOnly value={url} onFocus={(event) => event.currentTarget.select()} className="h-12 min-w-0 flex-1 rounded-[12px] font-mono text-sm" />
            <Button type="button" variant="outline" onClick={() => void copy()} className="h-12 shrink-0 rounded-[12px]">
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          {textedTo && <p className="text-xs text-stone">We texted this link to {textedTo}.</p>}
        </div>

        {!settledBad && (
          <p className="flex items-center gap-2 rounded-[12px] border-[1.5px] border-border bg-white p-3 text-sm dark:bg-card">
            <Clock className="size-4 shrink-0 text-ember" aria-hidden="true" />
            {status === "pending" ? "The customer is paying now…" : "Waiting for the customer to open the link and pay."}
          </p>
        )}
      </div>
    </SellDialog>
  );
}
