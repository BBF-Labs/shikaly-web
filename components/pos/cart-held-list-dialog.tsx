"use client";

import { PauseCircle, PlayCircle } from "lucide-react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import type { IPosHeldCart } from "@/interface";
import { cn, formatDateTime } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface CartHeldListDialogProps {
  open: boolean;
  heldCarts: IPosHeldCart[];
  loading: boolean;
  error?: string | null;
  /** Resuming replaces the cart, so it waits until the current sale is held or cleared. */
  cartHasItems: boolean;
  /** The held cart being resumed right now. */
  resumingId: string | null;
  onClose: () => void;
  onResume: (heldCart: IPosHeldCart) => void;
}

/** Held sales on this till, newest first; one tap resumes. */
export function CartHeldListDialog({
  open,
  heldCarts,
  loading,
  error,
  cartHasItems,
  resumingId,
  onClose,
  onResume,
}: CartHeldListDialogProps) {
  const { format: formatPrice } = useBusinessCurrency();
  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title="Held sales"
      description={cartHasItems ? "Hold or clear the current sale first, then resume one of these." : "Pick up where you left off."}
      icon={<PauseCircle className="text-ember" aria-hidden="true" />}
      size="md"
    >
      <RequestErrorBanner error={error ? { title: "Couldn't load held sales", messages: [error] } : null} className="mb-3" />
      {loading ? (
        <ul className="flex flex-col gap-2" aria-label="Loading held sales">
          {[0, 1].map((index) => (
            <li key={index} className="h-18 animate-pulse rounded-[1rem] bg-white/70" />
          ))}
        </ul>
      ) : heldCarts.length === 0 ? (
        <p className="rounded-[1rem] bg-white/60 px-4 py-8 text-center text-sm text-(--lp-muted)">No sales on hold.</p>
      ) : (
        <ul className="flex flex-col gap-2" aria-label="Held sales">
          {heldCarts.map((held) => (
            <li key={held.id}>
              <Button
                type="button"
                variant="outline"
                disabled={cartHasItems || !!resumingId}
                onClick={() => onResume(held)}
                aria-label={`Resume ${held.label}, ${held.item_count} items, ${formatPrice(held.total_minor)}`}
                className={cn(
                  "flex min-h-18 w-full items-center justify-start gap-3 rounded-[1rem] bg-card px-4 py-3 text-left font-normal",
                  resumingId === held.id && "border-ember ring-2 ring-ember",
                )}
              >
                <PlayCircle className="size-7 shrink-0 text-ember" aria-hidden="true" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center gap-2">
                    {held.reference && (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-(--lp-surface) px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink border border-border">
                        {held.reference}
                      </span>
                    )}
                    <span className="truncate font-semibold text-(--lp-ink)">{held.reason || held.label}</span>
                  </span>
                  <span className="truncate text-xs text-(--lp-muted)">
                    {held.item_count} {held.item_count === 1 ? "item" : "items"} · held {formatDateTime(held.held_at)} by {held.held_by}
                  </span>
                </span>
                <span className="font-display text-lg font-semibold tracking-tight tabular-nums">{formatPrice(held.total_minor)}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </SellDialog>
  );
}
