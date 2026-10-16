"use client";

import { PauseCircle, PlayCircle } from "lucide-react";

import { RequestErrorBanner } from "@/components/auth";
import type { IPosHeldCart } from "@/interface";
import { cn, formatDateTime, formatGHS } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";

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
            <li key={index} className="h-18 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </ul>
      ) : heldCarts.length === 0 ? (
        <p className="rounded-2xl bg-white/60 px-4 py-8 text-center text-sm text-stone">No sales on hold.</p>
      ) : (
        <ul className="flex flex-col gap-2" aria-label="Held sales">
          {heldCarts.map((held) => (
            <li key={held.id}>
              <button
                type="button"
                disabled={cartHasItems || !!resumingId}
                onClick={() => onResume(held)}
                aria-label={`Resume ${held.label}, ${held.item_count} items, ${formatGHS(held.total_minor)}`}
                className={cn(
                  "pressable flex min-h-18 w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left ring-1 ring-charcoal/5 outline-none hover:ring-charcoal/20 focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-60",
                  resumingId === held.id && "ring-2 ring-ember",
                )}
              >
                <PlayCircle className="size-7 shrink-0 text-ember" aria-hidden="true" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold">{held.label}</span>
                  <span className="truncate text-xs text-stone">
                    {held.item_count} {held.item_count === 1 ? "item" : "items"} · held {formatDateTime(held.held_at)} by {held.held_by}
                  </span>
                </span>
                <span className="font-display text-lg font-extrabold tracking-tight tabular-nums">{formatGHS(held.total_minor)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </SellDialog>
  );
}
