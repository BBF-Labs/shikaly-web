"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, BellOff, ChevronRight } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { INotificationItem } from "@/interface";
import { cn } from "@/lib/utils";

import { chipClass } from "./status-chip";

export interface NotificationsPopoverProps {
  className?: string;
  items?: INotificationItem[];
  unreadCount?: number;
  onNotificationClick?: (item: INotificationItem) => void;
  onMarkAllRead?: () => void;
}

const DEFAULT_NOTIFICATIONS: INotificationItem[] = [];

export function NotificationsPopover({
  className,
  items: initialItems = DEFAULT_NOTIFICATIONS,
  unreadCount: unreadCountProp,
  onNotificationClick,
  onMarkAllRead,
}: NotificationsPopoverProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<INotificationItem[]>(initialItems);

  useEffect(() => {
    setItems((prev) => {
      if (prev === initialItems) return prev;
      if (
        prev.length === initialItems.length &&
        prev.every(
          (item, idx) =>
            item.id === initialItems[idx]?.id &&
            item.read === initialItems[idx]?.read &&
            item.title === initialItems[idx]?.title,
        )
      ) {
        return prev;
      }
      return initialItems;
    });
  }, [initialItems]);

  const unreadCount = unreadCountProp !== undefined
    ? unreadCountProp
    : items.filter((i) => !i.read).length;

  const handleMarkAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    onMarkAllRead?.();
  };

  const handleItemClick = (item: INotificationItem) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, read: true } : i)),
    );
    onNotificationClick?.(item);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} new` : "Notifications"}
        className={cn(
          "relative inline-grid size-9 cursor-pointer place-items-center rounded-full text-(--lp-ink) outline-none transition-[background-color,transform] duration-150 hover:bg-(--lp-surface) active:scale-[0.95] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
          className,
        )}
        title="Notifications"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-(--lp-ember) ring-2 ring-(--lp-bg)" aria-hidden="true" />
        )}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[min(24rem,calc(100vw-1.5rem))] rounded-[1.25rem] border-0 bg-(--lp-bg) p-2 text-(--lp-ink) shadow-[0_16px_40px_rgb(20_21_20/0.16)] outline-none"
      >
        <div className="flex items-center justify-between gap-3 px-3 pt-2 pb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight">Notifications</h2>
            {unreadCount > 0 && <span className={chipClass("warn", "px-2.5 py-0.5 text-xs")}>{unreadCount} new</span>}
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="h-9 cursor-pointer rounded-full px-3 text-sm font-medium text-(--lp-ink) outline-none transition-colors hover:bg-(--lp-surface) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
            >
              Mark all read
            </button>
          )}
        </div>

        <div className="flex max-h-[22rem] flex-col gap-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
                <BellOff className="size-5" aria-hidden="true" />
              </span>
              <p className="text-base font-semibold">You&apos;re all caught up</p>
              <p className="text-[0.9375rem] text-(--lp-muted)">New alerts about sales, stock and payouts show up here.</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => handleItemClick(item)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    handleItemClick(item);
                  }
                }}
                className={cn(
                  "flex cursor-pointer flex-col gap-1 rounded-[1rem] p-3.5 outline-none transition-colors focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
                  item.read ? "hover:bg-(--lp-surface)" : "bg-(--lp-surface) hover:bg-(--lp-raise)",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    {!item.read && <span className="size-2.5 shrink-0 rounded-full bg-(--lp-ember)" aria-hidden="true" />}
                    <span className="truncate text-[0.9375rem] font-semibold">{item.title}</span>
                  </span>
                  <span className="shrink-0 text-sm text-(--lp-muted)">{item.timestamp}</span>
                </div>
                <p className="text-[0.9375rem] leading-snug text-(--lp-muted)">{item.description}</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className={chipClass(item.badgeTone === "ok" ? "ok" : item.badgeTone === "warn" ? "warn" : "neutral", "px-2.5 py-0.5 text-xs")}>{item.badge}</span>
                  {item.actionHref && (
                    <Link
                      href={item.actionHref}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
                    >
                      {item.actionLabel}
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
