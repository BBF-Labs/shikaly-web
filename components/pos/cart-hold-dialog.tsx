"use client";

import { PauseCircle } from "lucide-react";
import { useId, useRef, useState } from "react";

import { PillButton, RequestErrorBanner } from "@/components/auth";
import { formatGHS } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";

export interface CartHoldDialogProps {
  open: boolean;
  /** Prefilled label, e.g. "Customer 3". */
  defaultLabel: string;
  itemCount: number;
  totalMinor: number;
  pending?: boolean;
  error?: string | null;
  onCancel: () => void;
  onHold: (label: string) => void;
}

const LABEL_SUGGESTIONS = ["Getting more cash", "Checking prescription", "Fetching an item"];

/** Parks the current sale under a label so the next customer can be served. */
export function CartHoldDialog({ open, defaultLabel, itemCount, totalMinor, pending, error, onCancel, onHold }: CartHoldDialogProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [label, setLabel] = useState(defaultLabel);

  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title="Hold this sale"
      description={`${itemCount} ${itemCount === 1 ? "item" : "items"} · ${formatGHS(totalMinor)}. Resume it from Held when they're back.`}
      icon={<PauseCircle className="text-ember" aria-hidden="true" />}
      initialFocus={inputRef}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          onHold(label.trim() || defaultLabel);
        }}
      >
        <div className="flex flex-col gap-2">
          <label htmlFor={id} className="text-sm font-semibold">
            Label
          </label>
          <input
            ref={inputRef}
            id={id}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            onFocus={(event) => event.target.select()}
            maxLength={40}
            className="h-12 w-full rounded-xl bg-white px-3.5 text-base ring-1 ring-charcoal/10 outline-none focus-visible:ring-2 focus-visible:ring-ember"
          />
          <div className="flex flex-wrap gap-2">
            {LABEL_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setLabel(`${defaultLabel} · ${suggestion}`)}
                className="pressable min-h-10 rounded-full bg-white px-3.5 text-sm font-medium ring-1 ring-charcoal/10 outline-none hover:bg-sand focus-visible:ring-4 focus-visible:ring-ember/30"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
        <RequestErrorBanner error={error ? { title: "Couldn't hold the sale", messages: [error] } : null} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <PillButton variant="outline" onClick={onCancel} className="sm:flex-1">
            Cancel
          </PillButton>
          <PillButton type="submit" variant="dark" pending={pending} className="sm:flex-1">
            Hold sale
          </PillButton>
        </div>
      </form>
    </SellDialog>
  );
}
