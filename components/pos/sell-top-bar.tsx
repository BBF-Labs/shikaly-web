"use client";

import {
  ArrowLeft,
  ArrowLeftRight,
  Clock3,
  CloudUpload,
  LoaderCircle,
  Lock,
  LogOut,
  MonitorSmartphone,
  PauseCircle,
  ShoppingBasket,
  RotateCcw,
  Wifi,
  WifiOff,
} from "lucide-react";

import { NotificationsPopover } from "@/components/dashboard";
import { BrandLockup } from "@/components/layout";
import { Button, ButtonLink } from "@/components/ui/button";
import type { INotificationItem } from "@/interface";
import { ROUTES, type ISoundSettings } from "@/lib";
import { cn } from "@/lib/utils";

import { SoundMenu } from "./sound-menu";

export interface SellTopBarProps {
  businessName: string;
  branchName: string;
  tillName?: string;
  cashierName: string;
  /** "Shift open since 08:02". */
  shiftLabel: string | null;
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
  // Pay-ins, payouts and drops; left out when the business has no drawer or the cashier can't move cash.
  onOpenCashMovement?: () => void;
  onOpenCustomerCarts?: () => void;
  customerCartCount?: number;
  onOpenCustomerScreen?: () => void;
  customerScreenOn?: boolean;
  onEndShift?: () => void;
  canBackOffice?: boolean;
  onLock?: () => void;
  // This till's sound settings; the menu is left out without them.
  sound?: ISoundSettings;
  onSoundMuted?: (muted: boolean) => void;
  onSoundVolume?: (volume: number) => void;
}

/** The till's header: where and who, shift and connection state, held carts and returns. */
export function SellTopBar({
  businessName,
  branchName,
  tillName,
  cashierName,
  shiftLabel,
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
  onOpenCashMovement,
  onOpenCustomerCarts,
  customerCartCount = 0,
  onOpenCustomerScreen,
  customerScreenOn = false,
  onEndShift,
  canBackOffice = true,
  onLock,
  sound,
  onSoundMuted,
  onSoundVolume,
}: SellTopBarProps) {
  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 bg-(--lp-bg) px-3 py-2.5 text-(--lp-ink) sm:px-4 print:hidden">
      {canBackOffice && (
        <ButtonLink
          href={ROUTES.DASHBOARD}
          aria-label="Back to office"
          title="Back to office"
          variant="ghost"
          size="sm"
          className="h-11 rounded-full bg-(--lp-surface) px-4 text-(--lp-ink) hover:bg-(--lp-raise) hover:text-(--lp-ink) flex items-center gap-2"
        >
          <ArrowLeft className="size-5 shrink-0" aria-hidden="true" />
          <span className="hidden xl:inline font-semibold text-sm">
            Back to office
          </span>
        </ButtonLink>
      )}
      <div className="hidden shrink-0 sm:block">
        <span className="lp-logo-on-dark shrink-0 items-center">
          <BrandLockup inverse size="sm" href="" />
        </span>
        <span className="lp-logo-on-light shrink-0 items-center">
          <BrandLockup size="sm" href="" />
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        <p className="truncate text-lg font-semibold tracking-tight sm:text-xl">
          {businessName}
          <span className="font-body text-base font-medium text-(--lp-muted)">
            {" "}
            · {branchName}
            {tillName ? ` · ${tillName}` : ""}
          </span>
        </p>
        <div className="flex min-w-0 items-center gap-1.5 truncate text-sm text-(--lp-muted)">
          <Clock3
            className="size-3.5 shrink-0 text-(--lp-muted)"
            aria-hidden="true"
          />
          <span>{shiftLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{cashierName}</span>
        </div>
      </div>

      <div className="flex w-full min-w-0 flex-wrap items-center gap-1.5 py-0.5 sm:gap-2 lg:w-auto">
        <span
          role="status"
          aria-label={online ? (syncing ? "Syncing" : "Online") : "Offline"}
          title={
            online
              ? syncing
                ? "Syncing"
                : "Online"
              : "Offline: sales are saved on this till"
          }
          className={cn(
            "inline-flex h-11 shrink-0 items-center gap-2 rounded-full text-base font-semibold",
            online ? "px-2" : "bg-(--lp-ember) px-4 text-(--lp-ember-ink)",
          )}
        >
          {syncing ? (
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          ) : online ? (
            <Wifi className="size-5" aria-hidden="true" />
          ) : (
            <WifiOff className="size-5" aria-hidden="true" />
          )}
          {queuedCount > 0 && (
            <span className="hidden xl:inline">
              · {queuedCount} to sync
            </span>
          )}
        </span>

        <ButtonLink
            href={ROUTES.POS_SYNC}
            aria-label={
              attentionCount > 0
                ? `Sync: ${attentionCount} need review`
                : queuedCount > 0
                  ? `Sync: ${queuedCount} waiting`
                  : "Sync"
            }
            variant="ghost"
            size="default"
            className={cn(
              "h-11 shrink-0 rounded-full font-semibold text-sm",
              attentionCount > 0
                ? "bg-(--lp-ember) text-(--lp-ember-ink) hover:brightness-105"
                : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
            )}
            icon={<CloudUpload className="size-4" aria-hidden="true" />}
          >
            <span className="hidden xl:inline">{attentionCount > 0 ? "Needs review" : "Sync"}</span>
            {(queuedCount > 0 || attentionCount > 0) && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-(--lp-ink)/10 px-2 text-sm font-semibold">
                {attentionCount > 0 ? attentionCount : queuedCount}
              </span>
            )}
          </ButtonLink>
        <NotificationsPopover
          items={notifications}
          unreadCount={unreadNotificationsCount}
          onNotificationClick={onNotificationClick}
          onMarkAllRead={onMarkAllNotificationsRead}
          className="size-11 shrink-0 rounded-full border-transparent bg-(--lp-surface) text-(--lp-ink) hover:border-transparent hover:bg-(--lp-raise)"
        />
        <Button
          type="button"
          variant="ghost"
          size="default"
          onClick={onOpenHeld}
          className="h-11 shrink-0 rounded-full bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise) hover:text-(--lp-ink) font-semibold text-sm"
          icon={<PauseCircle className="size-4" aria-hidden="true" />}
        >
          <span className="hidden xl:inline">Held</span>
          <span
            aria-label={`${heldCount} held`}
            className="inline-flex min-w-5 items-center justify-center rounded-full bg-(--lp-ink)/10 px-2 text-sm font-semibold"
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
            className="relative h-11 shrink-0 rounded-full bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise) hover:text-(--lp-ink) font-semibold text-sm"
            icon={<ShoppingBasket className="size-4" aria-hidden="true" />}
            title="Waiting list"
          >
            <span className="hidden xl:inline">Waiting</span>
            {customerCartCount > 0 && (
              <span className="ml-1 rounded-full bg-(--lp-ember) px-2 py-0.5 text-sm font-semibold leading-none text-(--lp-ember-ink)">
                {customerCartCount}
              </span>
            )}
          </Button>
        )}
        {onOpenCustomerScreen && (
          <Button
            type="button"
            variant="ghost"
            size="default"
            onClick={onOpenCustomerScreen}
            className="h-11 shrink-0 rounded-full bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise) hover:text-(--lp-ink) font-semibold text-sm"
            icon={
              <MonitorSmartphone
                className={
                  customerScreenOn ? "size-4 text-(--lp-green)" : "size-4"
                }
                aria-hidden="true"
              />
            }
            title="Customer screen"
          >
            <span className="hidden xl:inline">Customer screen</span>
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="default"
          onClick={onOpenRefund}
          aria-keyshortcuts="F9"
          className="h-11 shrink-0 rounded-full bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise) hover:text-(--lp-ink) font-semibold text-sm"
          icon={<RotateCcw className="size-4" aria-hidden="true" />}
        >
          <span className="hidden xl:inline">Returns</span>
        </Button>
        {onOpenCashMovement && (
          <Button
            type="button"
            variant="ghost"
            size="default"
            onClick={onOpenCashMovement}
            className="h-11 shrink-0 rounded-full bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise) hover:text-(--lp-ink) font-semibold text-sm"
            icon={<ArrowLeftRight className="size-4" aria-hidden="true" />}
            title="Cash in/out"
          >
            <span className="hidden xl:inline">Cash in/out</span>
          </Button>
        )}

        {sound && onSoundMuted && onSoundVolume && (
          <SoundMenu settings={sound} onMuted={onSoundMuted} onVolume={onSoundVolume} />
        )}

        {onLock && (
          <Button
            type="button"
            variant="ghost"
            size="default"
            onClick={onLock}
            className="h-11 shrink-0 rounded-full bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise) hover:text-(--lp-ink) font-semibold text-sm"
            icon={<Lock className="size-4" aria-hidden="true" />}
            title="Lock the till"
          >
            <span className="hidden xl:inline">Lock</span>
          </Button>
        )}

        {onEndShift ? (
          <Button
            type="button"
            variant="ghost"
            size="default"
            onClick={onEndShift}
            className="h-11 shrink-0 rounded-full bg-(--lp-ember) text-(--lp-ember-ink) hover:brightness-105 hover:text-(--lp-ember-ink) font-semibold text-sm"
            icon={<LogOut className="size-4" aria-hidden="true" />}
            title="End shift and close register"
          >
            <span>End shift</span>
          </Button>
        ) : (
          <ButtonLink
            href={ROUTES.POS_SHIFT_CLOSE}
            variant="ghost"
            size="default"
            className="h-11 shrink-0 rounded-full bg-(--lp-ember) text-(--lp-ember-ink) hover:brightness-105 hover:text-(--lp-ember-ink) font-semibold text-sm"
            icon={<LogOut className="size-4" aria-hidden="true" />}
            title="End shift and close register"
          >
            <span>End shift</span>
          </ButtonLink>
        )}
      </div>
    </header>
  );
}
