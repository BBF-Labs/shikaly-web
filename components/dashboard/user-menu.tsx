"use client";

import { ChevronDown, LogOut } from "lucide-react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn, initialsFromName } from "@/lib/utils";

import { MENU_STYLES } from "./menu-styles";

export interface UserMenuProps {
  name: string;
  /** "Owner", "Cashier", ... */
  roleLabel: string;
  /** Email or phone, shown under the name inside the menu. */
  contact?: string | null;
  onSignOut: () => void;
  /** Hide the name beside the avatar (the phone top bar). */
  compact?: boolean;
  className?: string;
}

/** Initials avatar that opens the signed-in person's menu. */
export function UserMenu({ name, roleLabel, contact, onSignOut, compact = false, className }: UserMenuProps) {
  const initials = initialsFromName(name) || "?";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account menu for ${name}`}
        className={cn(
          "pressable inline-flex h-11 shrink-0 items-center gap-2.5 rounded-full p-1 font-body text-charcoal hover:bg-white focus-visible:ring-4 focus-visible:ring-ember/30 data-[popup-open]:bg-white",
          !compact && "pr-3",
          className,
        )}
      >
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-forest text-xs font-semibold tracking-wide text-white"
        >
          {initials}
        </span>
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

      <DropdownMenuContent align="end" className={MENU_STYLES.CONTENT}>
        <div className="flex items-center gap-3 px-3 pt-2.5 pb-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-semibold text-white"
          >
            {initials}
          </span>
          <div className="flex min-w-0 flex-col">
            <p className="truncate text-sm font-semibold">{name}</p>
            {contact && <p className="truncate text-xs text-stone">{contact}</p>}
            <p className="mt-1 w-fit rounded-full bg-mint px-2 py-0.5 text-[0.6875rem] font-semibold text-mint-ink">
              {roleLabel}
            </p>
          </div>
        </div>
        <div aria-hidden="true" className="mx-2 mb-1 h-px bg-charcoal/5" />
        <DropdownMenuItem onClick={onSignOut} className={cn(MENU_STYLES.ITEM, "font-semibold")}>
          <LogOut className="size-4 text-stone" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
