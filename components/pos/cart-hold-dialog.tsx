"use client";

import { PauseCircle } from "lucide-react";
import { useId, useRef, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
          <Input
            ref={inputRef}
            id={id}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            onFocus={(event) => event.target.select()}
            maxLength={40}
            className="h-12 rounded-[12px] bg-white text-base"
          />
          <div className="flex flex-wrap gap-2">
            {LABEL_SUGGESTIONS.map((suggestion) => (
              <Button
                key={suggestion}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLabel(`${defaultLabel} · ${suggestion}`)}
                className="h-10 rounded-[10px] bg-white px-3.5 text-sm font-medium ring-1 ring-charcoal/10 hover:bg-sand"
              >
                {suggestion}
              </Button>
            ))}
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
    </SellDialog>
  );
}
