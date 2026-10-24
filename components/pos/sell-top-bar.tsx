"use client";

import { ArrowLeft, Clock3, CloudOff, CloudUpload, LoaderCircle, Lock, LogOut, MonitorSmartphone, PauseCircle, ShoppingBasket, RotateCcw, Store, Wifi } from "lucide-react";

import { NotificationsPopover } from "@/components/dashboard";
import { BrandLockup } from "@/components/layout";
import { Button, ButtonLink } from "@/components/ui/button";
import type { INotificationItem } from "@/interface";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

export interface SellTopBarProps {
  businessName: string;
  branchName: string;
  tillName?: string;
  cashierName: string;
  /** "Shift open since 08:02", or null without cash-drawer shifts. */
  shiftLabel: string | null;
  shiftsEnabled: boolean;
  online: boolean;
  /** Sales rung up offline, still waiting to sync. */
  queuedCount: number;
  /** Offline sales the server refused or that clash with the shift; they need a person's decision. */
  attentionCount: number;
  syncing: boolean;
  heldCount: number;
  notifications: INotificationItem[];
  unreadNotificationsCount?: number;
  onNotificationClick: (item: INotificationItem) => void;
  onMarkAllNotificationsRead: () => void;
  onOpenHeld: () => void;
  onOpenRefund: () => void;
  onOpenCustomerCarts?: () => void;
  customerCartCount?: number;
  onOpenCustomerScreen?: () => void;
  customerScreenOn?: boolean;
  onEndShift?: () => void;
  canBackOffice?: boolean;
  onLock?: () => void;
}

/** The till's forest header: where and who, shift and connection state, held carts and returns. */
export function SellTopBar({
  businessName,
  branchName,
  tillName,
  cashierName,
  shiftLabel,
  shiftsEnabled,
  online,
  queuedCount,
  attentionCount,
  syncing,
  heldCount,
  notifications,
  unreadNotificationsCount,
  onNotificationClick,
  onMarkAllNotificationsRead,
  onOpenHeld,
  onOpenRefund,
  onOpenCustomerCarts,
  customerCartCount = 0,
  onOpenCustomerScreen,
  customerScreenOn = false,
  onEndShift,
  canBackOffice = true,
  onLock,
}: SellTopBarProps) {
  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 bg-forest px-3 py-2.5 text-white sm:px-4 print:hidden">
      {canBackOffice && (
        <ButtonLink
          href={ROUTES.DASHBOARD}
          aria-label="Back to office"
          title="Back to office"
          variant="ghost"
          size="sm"
          className="h-11 rounded-[12px] bg-forest-raised px-3 text-white hover:bg-white/15 hover:text-white flex items-center gap-2"
        >
          <ArrowLeft className="size-5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline font-semibold text-xs tracking-tight">Back to office</span>
        </ButtonLink>
      )}
      <BrandLockup inverse size="sm" href="" className="hidden xl:flex" />

      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        <p className="truncate font-display text-base font-extrabold tracking-tight sm:text-lg">
          {businessName}
          <span className="font-body text-sm font-medium text-forest-muted">
            {" "}· {branchName}{tillName ? ` · ${tillName}` : ""}
          </span>
        </p>
        <div className="flex min-w-0 items-center gap-1.5 truncate text-xs text-forest-muted">
          {!shiftsEnabled ? (
            <>
              <Store className="size-3.5 shrink-0" aria-hidden="true" />
              No cash drawer for this business
            </>
          ) : (
            <>
              <Clock3 className="size-3.5 shrink-0 text-accent-2" aria-hidden="true" />
              <span>{shiftLabel}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="truncate">{cashierName}</span>
        </div>
      </div>

      <div className="no-scrollbar -mx-3 flex w-full min-w-0 items-center gap-1.5 overflow-x-auto overscroll-x-contain px-3 py-0.5 touch-pan-x sm:-mx-4 sm:gap-2 sm:px-4 lg:mx-0 lg:w-auto lg:px-0">
        <span
          role="status"
          className={cn(
            "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] px-3 text-xs font-semibold",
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

        {(queuedCount > 0 || attentionCount > 0) && (
          <ButtonLink
            href={ROUTES.POS_PENDING_SALES}
            variant="ghost"
            size="default"
            className={cn(
              "h-11 shrink-0 rounded-[12px] font-semibold text-sm hover:text-white",
              attentionCount > 0
                ? "bg-alert-soft text-alert-ink hover:bg-alert-soft/80 hover:text-alert-ink"
                : "bg-forest-raised text-white hover:bg-white/15",
            )}
            icon={<CloudUpload className="size-4" aria-hidden="true" />}
          >
            <span className="hidden sm:inline">{attentionCount > 0 ? "Needs review" : "Pending sales"}</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-[6px] bg-black/10 px-1.5 text-xs font-bold">
              {attentionCount > 0 ? attentionCount : queuedCount}
            </span>
          </ButtonLink>
        )}
        <NotificationsPopover
          items={notifications}
          unreadCount={unreadNotificationsCount}
          onNotificationClick={onNotificationClick}
          onMarkAllRead={onMarkAllNotificationsRead}
          className="size-11 shrink-0 rounded-[12px] border-transparent bg-forest-raised text-white hover:border-transparent hover:bg-white/15"
        />
        <Button
          type="button"
          variant="ghost"
          size="default"
          onClick={onOpenHeld}
          className="h-11 shrink-0 rounded-[12px] bg-forest-raised text-white hover:bg-white/15 hover:text-white font-semibold text-sm"
          icon={<PauseCircle className="size-4" aria-hidden="true" />}
        >
          <span className="hidden sm:inline">Held</span>
          <span
            aria-label={`${heldCount} held`}
            className="inline-flex min-w-5 items-center justify-center rounded-[6px] bg-white/20 px-1.5 text-xs font-bold"
          >
            {heldCount}
          </span>
        </Button>
        {onOpenCustomerCarts && (
          <Button
            type="button"
            variant="ghost"
            size="default"
            onClick={onOpenCustomerCarts}
            className="relative h-11 shrink-0 rounded-[12px] bg-forest-raised text-white hover:bg-white/15 hover:text-white font-semibold text-sm"
            icon={<ShoppingBasket className="size-4" aria-hidden="true" />}
            title="Customer carts"
          >
            <span className="hidden sm:inline">Customer carts</span>
            {customerCartCount > 0 && (
              <span className="ml-1 rounded-full bg-ember px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">{customerCartCount}</span>
            )}
          </Button>
        )}
        {onOpenCustomerScreen && (
          <Button
            type="button"
            variant="ghost"
            size="default"
            onClick={onOpenCustomerScreen}
            className="h-11 shrink-0 rounded-[12px] bg-forest-raised text-white hover:bg-white/15 hover:text-white font-semibold text-sm"
            icon={<MonitorSmartphone className={customerScreenOn ? "size-4 text-mint" : "size-4"} aria-hidden="true" />}
            title="Customer screen"
          >
            <span className="hidden sm:inline">Customer screen</span>
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="default"
          onClick={onOpenRefund}
          aria-keyshortcuts="F9"
          className="h-11 shrink-0 rounded-[12px] bg-forest-raised text-white hover:bg-white/15 hover:text-white font-semibold text-sm"
          icon={<RotateCcw className="size-4" aria-hidden="true" />}
        >
          <span className="hidden sm:inline">Returns</span>
        </Button>

        {onLock && (
          <Button
            type="button"
            variant="ghost"
            size="default"
            onClick={onLock}
            className="h-11 shrink-0 rounded-[12px] bg-forest-raised text-white hover:bg-white/15 hover:text-white font-semibold text-sm"
            icon={<Lock className="size-4" aria-hidden="true" />}
            title="Lock the till"
          >
            <span className="hidden sm:inline">Lock</span>
          </Button>
        )}

        {shiftsEnabled && (
          onEndShift ? (
            <Button
              type="button"
              variant="ghost"
              size="default"
              onClick={onEndShift}
              className="h-11 shrink-0 rounded-[12px] bg-white/15 hover:bg-white/25 hover:text-white text-white border border-white/20 font-semibold text-sm"
              icon={<LogOut className="size-4 text-accent-2" aria-hidden="true" />}
              title="End shift and close register"
            >
              <span>End shift</span>
            </Button>
          ) : (
            <ButtonLink
              href={ROUTES.POS_SHIFT_CLOSE}
              variant="ghost"
              size="default"
              className="h-11 shrink-0 rounded-[12px] bg-white/15 hover:bg-white/25 hover:text-white text-white border border-white/20 font-semibold text-sm"
              icon={<LogOut className="size-4 text-accent-2" aria-hidden="true" />}
              title="End shift and close register"
            >
              <span>End shift</span>
            </ButtonLink>
          )
        )}
      </div>
    </header>
  );
}
