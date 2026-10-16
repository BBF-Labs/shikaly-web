"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  category: "payments" | "inventory" | "sales";
  badge: string;
  badgeTone: "ok" | "warn" | "neutral";
  actionHref?: string;
  actionLabel?: string;
  timestamp: string;
  read?: boolean;
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-cash-momo",
    title: "Cash & MoMo are live",
    description:
      "Card payouts switch on once your business is verified. Cash and Mobile Money collections are active and ready to use.",
    category: "payments",
    badge: "Live",
    badgeTone: "ok",
    actionHref: ROUTES.PAYOUTS,
    actionLabel: "View payouts & verification",
    timestamp: "Active",
    read: false,
  },
  {
    id: "notif-low-stock",
    title: "5 items running low",
    description:
      "Selected inventory items in your active branch have reached or fallen below their reorder threshold.",
    category: "inventory",
    badge: "Stock",
    badgeTone: "warn",
    actionHref: ROUTES.INVENTORY,
    actionLabel: "Review stock levels",
    timestamp: "10m ago",
    read: false,
  },
  {
    id: "notif-shift-reports",
    title: "Shift variance & registers",
    description:
      "Cashier shifts, opening floats and end-of-day balances are synced and ready for manager review.",
    category: "sales",
    badge: "POS",
    badgeTone: "neutral",
    actionHref: ROUTES.SALES,
    actionLabel: "View sales & receipts",
    timestamp: "1h ago",
    read: false,
  },
];

export interface NotificationsPopoverProps {
  className?: string;
  onNotificationClick?: (item: NotificationItem) => void;
}

/**
 * Notifications popover anchored directly beneath the topbar bell icon:
 * Matches app notifications UI and Shikaly Paylead tactile styling.
 */
export function NotificationsPopover({
  className,
  onNotificationClick,
}: NotificationsPopoverProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);

  const unreadCount = items.filter((i) => !i.read).length;

  const handleMarkAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const handleItemClick = (item: NotificationItem) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, read: true } : i)),
    );
    onNotificationClick?.(item);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label="Notifications"
        className={cn(
          "icon-btn relative inline-grid size-9 place-items-center rounded-[10px] border border-transparent text-[#3f4a45] transition-colors hover:border-[#e6e2db] hover:bg-[#f1eee8] focus-visible:ring-4 focus-visible:ring-[#f15a24]/30 cursor-pointer outline-none",
          className,
        )}
        title="Notifications"
      >
        <Bell className="size-4.5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            className="bell-dot absolute top-2 right-2 size-2 rounded-full bg-[#f15a24] ring-1.5 ring-[#faf7f2]"
            aria-hidden="true"
          />
        )}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="menu w-[320px] sm:w-[360px] rounded-[16px] border-[1.5px] border-[#10251b] bg-white p-0 font-body text-[#10251b] shadow-[4px_4px_0_#10251b] outline-none duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e6e2db] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-[#10251b]">Notifications</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#fff1eb] px-2 py-0.5 text-[0.6875rem] font-bold text-[#f15a24]">
                {unreadCount} new
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="pressable rounded text-xs font-bold text-[#f15a24] hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>

        {/* Notification items list */}
        <div className="max-h-[22rem] divide-y divide-[#f1eee8] overflow-y-auto">
          {items.map((item) => {
            const isCashMoMo = item.id === "notif-cash-momo";
            return (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={cn(
                  "group flex flex-col gap-1.5 p-3.5 transition-colors cursor-pointer",
                  item.read ? "bg-white hover:bg-[#faf7f2]" : "bg-[#faf7f2]/60 hover:bg-[#faf7f2]",
                  isCashMoMo && "bg-[#f0faf4]/40 hover:bg-[#f0faf4]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {/* Status Dot */}
                    {isCashMoMo ? (
                      <span className="size-2 shrink-0 rounded-full bg-[#1d7a4c]" aria-hidden="true" />
                    ) : item.badgeTone === "warn" ? (
                      <span className="size-2 shrink-0 rounded-full bg-[#f15a24]" aria-hidden="true" />
                    ) : (
                      <span className="size-2 shrink-0 rounded-full bg-[#6b7570]" aria-hidden="true" />
                    )}

                    <span className="truncate text-xs font-bold text-[#10251b]">
                      {item.title}
                    </span>

                    <span
                      className={cn(
                        "chip inline-flex shrink-0 items-center rounded-full px-1.5 py-0.2 text-[0.625rem] font-bold",
                        item.badgeTone === "ok" && "bg-[#d9f2e3] text-[#1d7a4c]",
                        item.badgeTone === "warn" && "bg-[#fff1eb] text-[#f15a24]",
                        item.badgeTone === "neutral" && "bg-[#f1eee8] text-[#3f4a45]",
                      )}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <span className="shrink-0 text-[0.6875rem] text-[#8c9490]">
                    {item.timestamp}
                  </span>
                </div>

                <p className="text-[0.78rem] leading-relaxed text-[#59635e]">
                  {item.description}
                </p>

                {item.actionHref && (
                  <div className="mt-0.5 flex items-center">
                    <Link
                      href={item.actionHref}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 text-[0.72rem] font-bold text-[#10251b] hover:text-[#f15a24]"
                    >
                      <span>{item.actionLabel}</span>
                      <ChevronRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer note */}
        <div className="flex items-center gap-1.5 border-t border-[#e6e2db] bg-[#faf7f2] px-4 py-2.5 text-[0.7rem] text-[#6b7570] rounded-b-[16px]">
          <CheckCircle2 className="size-3.5 shrink-0 text-[#1d7a4c]" />
          <span className="truncate">Card payouts switch on once verified</span>
        </div>
      </PopoverContent>
    </Popover>
  );
}

