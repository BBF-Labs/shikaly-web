"use client";

import { ArrowLeft, Clock3, CloudOff, LoaderCircle, PauseCircle, RotateCcw, Store, Wifi } from "lucide-react";
import Link from "next/link";

import { BrandLockup } from "@/components/layout";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

export interface SellTopBarProps {
  businessName: string;
  branchName: string;
  cashierName: string;
  /** "Shift open since 08:02", or null in solo mode. */
  shiftLabel: string | null;
  soloMode: boolean;
  online: boolean;
  /** Sales rung up offline, still waiting to sync. */
  queuedCount: number;
  syncing: boolean;
  heldCount: number;
  onOpenHeld: () => void;
  onOpenRefund: () => void;
}

const BAR_BUTTON =
  "pressable inline-flex h-12 items-center gap-2 rounded-full px-4 text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-white/30";

/** The till's forest header: where and who, shift and connection state, held carts and returns. */
export function SellTopBar({
  businessName,
  branchName,
  cashierName,
  shiftLabel,
  soloMode,
  online,
  queuedCount,
  syncing,
  heldCount,
  onOpenHeld,
  onOpenRefund,
}: SellTopBarProps) {
  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 bg-forest px-3 py-2.5 text-white sm:px-4 print:hidden">
      <Link
        href={ROUTES.DASHBOARD}
        aria-label="Leave the till"
        className="pressable inline-flex size-12 items-center justify-center rounded-full bg-forest-raised outline-none hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-white/30"
      >
        <ArrowLeft className="size-5" aria-hidden="true" />
      </Link>
      <BrandLockup inverse size="sm" href="" className="hidden xl:flex" />

      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        <p className="truncate font-display text-base font-extrabold tracking-tight sm:text-lg">
          {businessName}
          <span className="font-body text-sm font-medium text-forest-muted"> · {branchName}</span>
        </p>
        <p className="flex min-w-0 items-center gap-1.5 truncate text-xs text-forest-muted">
          {soloMode ? (
            <>
              <Store className="size-3.5 shrink-0" aria-hidden="true" />
              Solo mode · no cash drawer
            </>
          ) : (
            <>
              <Clock3 className="size-3.5 shrink-0" aria-hidden="true" />
              {shiftLabel}
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="truncate">{cashierName}</span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        <span
          role="status"
          className={cn(
            "inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold",
            online ? "bg-mint text-mint-ink" : "bg-alert-soft text-alert-ink",
          )}
        >
          {syncing ? (
            <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
          ) : online ? (
            <Wifi className="size-3.5" aria-hidden="true" />
          ) : (
            <CloudOff className="size-3.5" aria-hidden="true" />
          )}
          {online ? (syncing ? "Syncing" : "Online") : "Offline"}
          {queuedCount > 0 && (
            <span className="hidden sm:inline">
              · {queuedCount} {queuedCount === 1 ? "sale" : "sales"} to sync
            </span>
          )}
        </span>

        <button type="button" onClick={onOpenHeld} className={cn(BAR_BUTTON, "bg-forest-raised hover:bg-white/15")}>
          <PauseCircle className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Held</span>
          <span
            aria-label={`${heldCount} held`}
            className="inline-flex min-w-6 items-center justify-center rounded-full bg-white/15 px-1.5 text-xs"
          >
            {heldCount}
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenRefund}
          aria-keyshortcuts="F9"
          className={cn(BAR_BUTTON, "bg-forest-raised hover:bg-white/15")}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Returns</span>
        </button>
      </div>
    </header>
  );
}
