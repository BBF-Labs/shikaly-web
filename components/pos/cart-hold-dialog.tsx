"use client";

import { PauseCircle } from "lucide-react";
import { useId, useRef, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";


import { SellDialog } from "./sell-dialog";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface CartHoldDialogProps {
  open: boolean;
  itemCount: number;
  totalMinor: number;
  initialReason?: string;
  defaultLabel?: string;
  pending?: boolean;
  error?: string | null;
  onCancel: () => void;
  onHold: (reason: string) => void;
}

const REASON_SUGGESTIONS = [
  "Stepped out for cash",
  "Fetching additional items",
  "Price / barcode check",
  "Prescription verification",
  "Customer stepped away",
  "Customer requested hold",
];

/** Parks the current sale under a reason or note so the next customer can be served. */
export function CartHoldDialog({
  open,
  itemCount,
  totalMinor,
  initialReason = "",
  defaultLabel,
  pending,
  error,
  onCancel,
  onHold,
}: CartHoldDialogProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [reason, setReason] = useState(
    initialReason || (defaultLabel && !defaultLabel.startsWith("Customer") ? defaultLabel : "")
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onHold(reason.trim());
  };

  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title="Hold this sale"
      icon={<PauseCircle className="text-ember" aria-hidden="true" />}
      initialFocus={inputRef}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 rounded-[1rem] bg-(--lp-surface) p-4 border border-border">
          <div className="font-display text-lg font-semibold tracking-tight text-(--lp-ink)">
            {itemCount} {itemCount === 1 ? "item" : "items"} · {formatPrice(totalMinor)}
          </div>
          <p className="text-xs font-normal text-(--lp-muted) leading-relaxed">
            Park this cart so you can serve the next customer.
          </p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-2">
          <label htmlFor={id} className="text-sm font-semibold text-(--lp-ink)">
            Reason for hold <span className="font-normal text-(--lp-muted)">(optional)</span>
          </label>
          <Input
            ref={inputRef}
            id={id}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="e.g. Stepped out for cash, price check, customer forgot phone…"
            maxLength={100}
            className="h-12 rounded-[1rem] bg-card text-base border-border focus-visible:ring-forest"
          />
          <div className="flex flex-wrap gap-2 pt-1">
            {REASON_SUGGESTIONS.map((suggestion) => {
              const active = reason === suggestion;
              return (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setReason(suggestion);
                    inputRef.current?.focus();
                  }}
                  className={`h-9 rounded-full px-3 text-xs font-semibold transition-all border ${
                    active
                      ? "bg-(--lp-ink) text-(--lp-bg) border-forest shadow-sm"
                      : "bg-card text-(--lp-ink) border-border hover:bg-(--lp-surface) active:scale-95"
                  }`}
                >
                  {suggestion}
                </button>
              );
            })}
          </div>
        </div>
        <RequestErrorBanner error={error ? { title: "Couldn't hold the sale", messages: [error] } : null} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button type="button" variant="outline" size="lg" onClick={onCancel} className="sm:flex-1">
            Cancel
          </Button>
          <Button type="submit" variant="dark" size="lg" pending={pending} className="sm:flex-1">
            Hold sale
          </Button>
        </div>
      </form>
    </div>
  </SellDialog>
  );
}
