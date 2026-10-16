"use client";

import { ChevronDown, LogOut, Settings, User } from "lucide-react";
import Link from "next/link";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

import { MENU_STYLES } from "./menu-styles";
import { UserAvatar } from "./user-avatar";

export interface UserMenuProps {
  name: string;
  /** "Owner", "Cashier", ... */
  roleLabel: string;
  /** Email or phone, shown under the name inside the menu. */
  contact?: string | null;
  seed?: string;
  onSignOut: () => void;
  /** Hide the name beside the avatar (e.g. in the header top bar). */
  compact?: boolean;
  className?: string;
}

/**
 * Account menu trigger and dropdown displaying the user's Dicebear avatar.
 */
export function UserMenu({
  name,
  roleLabel,
  contact,
  seed,
  onSignOut,
  compact = false,
  className,
}: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account menu for ${name}`}
        className={cn(
          "pressable inline-flex shrink-0 items-center justify-center rounded-full transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-ember/30",
          compact
            ? "size-9 p-0"
            : "h-11 gap-2.5 p-1 pr-3 font-body text-charcoal hover:bg-white data-popup-open:bg-white",
          className,
        )}
      >
        <UserAvatar
          name={name}
          seed={seed}
          size={compact ? 34 : 36}
          className="ring-1 ring-black/10 dark:ring-white/20 shadow-sm"
        />
        {!compact && (
          <>
            <span className="hidden min-w-0 flex-col text-left leading-tight xl:flex">
              <span className="max-w-36 truncate text-sm font-semibold">{name}</span>
              <span className="text-xs text-stone">{roleLabel}</span>
            </span>
            <ChevronDown className="hidden size-4 text-stone xl:block" aria-hidden="true" />
          </>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className={cn(
          MENU_STYLES.CONTENT,
          "w-60 border-[1.5px] border-[#10251b] shadow-[4px_4px_0_#10251b]",
        )}
      >
        <div className="flex items-center gap-3 px-3 pt-2.5 pb-3">
          <UserAvatar name={name} seed={seed} size={40} className="ring-1 ring-black/10" />
          <div className="flex min-w-0 flex-col">
            <p className="truncate text-sm font-bold text-charcoal">{name}</p>
            {contact && <p className="truncate text-xs text-stone">{contact}</p>}
            <span className="mt-1 w-fit rounded-full bg-mint px-2 py-0.5 text-[0.6875rem] font-bold text-mint-ink">
              {roleLabel}
            </span>
          </div>
        </div>

        <div aria-hidden="true" className="mx-2 mb-1 h-px bg-charcoal/10" />

        <DropdownMenuLinkItem render={<Link href={ROUTES.PROFILE} />} className={MENU_STYLES.ITEM}>
          <User className="size-4 text-stone" aria-hidden="true" />
          Profile & Security
        </DropdownMenuLinkItem>

        <DropdownMenuLinkItem render={<Link href={ROUTES.SETTINGS} />} className={MENU_STYLES.ITEM}>
          <Settings className="size-4 text-stone" aria-hidden="true" />
          Settings
        </DropdownMenuLinkItem>

        <div aria-hidden="true" className="mx-2 my-1 h-px bg-charcoal/10" />

        <DropdownMenuItem
          onClick={onSignOut}
          className={cn(
            MENU_STYLES.ITEM,
            "font-bold text-danger focus:bg-danger/10 focus:text-danger",
          )}
        >
          <LogOut className="size-4 text-danger" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
