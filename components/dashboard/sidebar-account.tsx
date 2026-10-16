"use client";

import { ChevronsUpDown, LogOut, Settings, User, Users } from "lucide-react";
import Link from "next/link";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TMembershipRole } from "@/interface";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

import { MENU_STYLES } from "./menu-styles";
import { UserAvatar } from "./user-avatar";

export interface SidebarAccountProps {
  name: string;
  roleLabel: string;
  contact?: string | null;
  seed?: string;
  currentRole: TMembershipRole;
  onSignOut: () => void;
  onNavigate?: () => void;
  className?: string;
}

/**
 * Sidebar profile account row and popover menu matching the Shikaly UI reference.
 */
export function SidebarAccount({
  name,
  roleLabel,
  contact,
  seed,
  currentRole,
  onSignOut,
  onNavigate,
  className,
}: SidebarAccountProps) {
  const canManageStaff = ["owner", "business_administrator", "manager"].includes(currentRole);

  return (
    <div className={cn("relative w-full", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Account menu for ${name}`}
          className="pressable flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-white/30 data-popup-open:bg-white/10"
        >
          <UserAvatar
            name={name}
            seed={seed}
            size={34}
            className="ring-1 ring-white/20 shrink-0"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold leading-tight text-white">
              {name}
            </span>
            <span className="block truncate text-xs text-[#cfe0d6]/70">
              {roleLabel} · My account
            </span>
          </span>
          <ChevronsUpDown
            className="size-4 shrink-0 text-[#cfe0d6]/60"
            aria-hidden="true"
          />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="start"
          side="top"
          sideOffset={8}
          className={cn(
            MENU_STYLES.CONTENT,
            "w-64 border-[1.5px] border-[#10251b] shadow-[4px_4px_0_#10251b]",
          )}
        >
          <div className="flex items-center gap-3 p-3">
            <UserAvatar name={name} seed={seed} size={40} className="ring-1 ring-black/10" />
            <div className="flex min-w-0 flex-col">
              <p className="truncate text-sm font-bold text-charcoal">{name}</p>
              {contact && <p className="truncate text-xs text-stone">{contact}</p>}
              <span className="mt-1 w-fit rounded-full bg-mint px-2 py-0.5 text-[0.6875rem] font-bold text-mint-ink">
                {roleLabel}
              </span>
            </div>
          </div>

          <div aria-hidden="true" className="mx-2 my-1 h-px bg-charcoal/10" />

          <DropdownMenuLinkItem
            render={<Link href={ROUTES.PROFILE} onClick={onNavigate} />}
            className={MENU_STYLES.ITEM}
          >
            <User className="size-4 text-stone" aria-hidden="true" />
            Profile & Security
          </DropdownMenuLinkItem>

          <DropdownMenuLinkItem
            render={<Link href={ROUTES.SETTINGS} onClick={onNavigate} />}
            className={MENU_STYLES.ITEM}
          >
            <Settings className="size-4 text-stone" aria-hidden="true" />
            Settings & Account
          </DropdownMenuLinkItem>

          {canManageStaff && (
            <DropdownMenuLinkItem
              render={<Link href={ROUTES.STAFF} onClick={onNavigate} />}
              className={MENU_STYLES.ITEM}
            >
              <Users className="size-4 text-stone" aria-hidden="true" />
              Staff & Shifts
            </DropdownMenuLinkItem>
          )}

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
    </div>
  );
}
