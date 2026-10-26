"use client";

import { Check, Clock, Copy, Link2, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TPayLinkStatus } from "@/interface";
import { cn } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";

export interface ICheckoutLinkRow {
  url: string;
  amountLabel: string;
  sentTo: string;
  status: TPayLinkStatus;
}

export interface CheckoutLinkDialogProps {
  links: ICheckoutLinkRow[];
  cancelling: boolean;
  onCancel: () => void;
  onClose: () => void;
}

function LinkRow({ link }: { link: ICheckoutLinkRow }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <li className="flex flex-col gap-2 rounded-[1rem] border border-border bg-card p-3 dark:bg-card">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-sm font-semibold">{link.sentTo}</span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="font-display text-base font-semibold tabular-nums">{link.amountLabel}</span>
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
              link.status === "paid" ? "bg-mint text-mint-ink" : "bg-(--lp-surface) text-(--lp-muted) dark:bg-muted",
            )}
          >
            {link.status === "paid" ? "Paid" : link.status === "pending" ? "Paying" : "Waiting"}
          </span>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Input readOnly value={link.url} aria-label="Checkout link" onFocus={(event) => event.currentTarget.select()} className="h-10 min-w-0 flex-1 rounded-full font-mono text-xs" />
        <Button type="button" variant="outline" onClick={() => void copy()} className="h-10 shrink-0 rounded-full">
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </li>
  );
}

export function CheckoutLinkDialog({ links, cancelling, onCancel, onClose }: CheckoutLinkDialogProps) {
  const settledBad = links.some((link) => link.status === "failed" || link.status === "expired");

  return (
    <SellDialog
      open
      onOpenChange={() => undefined}
      hideClose
      title={settledBad ? "A link wasn't paid" : "Waiting for the customer"}
      description={settledBad ? "Nothing was charged for it. Cancel the sale to start again." : "Share the link. This screen updates when they pay."}
      icon={settledBad ? <TriangleAlert className="text-ember" aria-hidden="true" /> : <Link2 className="text-ember" aria-hidden="true" />}
      size="md"
      footer={
        <Button type="button" variant="outline" onClick={settledBad ? onClose : onCancel} disabled={cancelling} className="h-12 rounded-[1rem]">
          {settledBad ? "Back to cart" : "Cancel sale"}
        </Button>
      }
    >
      <div className="flex flex-col gap-3" aria-live="polite">
        <ul className="flex flex-col gap-2">
          {links.map((link, index) => (
            <LinkRow key={`${link.url}-${index}`} link={link} />
          ))}
        </ul>
        {!settledBad && (
          <p className="flex items-center gap-2 text-sm text-(--lp-muted)">
            <Clock className="size-4 shrink-0 text-ember" aria-hidden="true" />
            Waiting for the customer to open the link and pay.
          </p>
        )}
      </div>
    </SellDialog>
  );
}
