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
          className="flex w-full cursor-pointer items-center gap-3 rounded-[1rem] p-2 text-left outline-none transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-(--lp-raise) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 data-popup-open:bg-(--lp-raise)"
        >
          <UserAvatar
            name={name}
            seed={seed}
            size={36}
            className="shrink-0"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[0.9375rem] font-semibold leading-tight text-(--lp-ink)">
              {name}
            </span>
            <span className="block truncate text-sm text-(--lp-muted)">
              {roleLabel} · My account
            </span>
          </span>
          <ChevronsUpDown
            className="size-4 shrink-0 text-(--lp-muted)"
            aria-hidden="true"
          />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="start"
          side="top"
          sideOffset={8}
          className={cn(MENU_STYLES.CONTENT, "w-72")}
        >
          <div className="flex items-center gap-3 rounded-[1rem] bg-(--lp-surface) p-3">
            <UserAvatar name={name} seed={seed} size={44} />
            <div className="flex min-w-0 flex-col">
              <p className="truncate text-base font-semibold">{name}</p>
              {contact && <p className="truncate text-sm text-(--lp-muted)">{contact}</p>}
              <span className="mt-1 w-fit rounded-full bg-(--lp-mint) px-2.5 py-0.5 text-xs font-medium text-(--lp-mint-ink)">{roleLabel}</span>
            </div>
          </div>

          <div className="mt-1 flex flex-col">
            <DropdownMenuLinkItem render={<Link href={ROUTES.PROFILE} onClick={onNavigate} />} className={MENU_STYLES.ITEM}>
              <User className="size-4" aria-hidden="true" />
              Your profile
            </DropdownMenuLinkItem>

            <DropdownMenuLinkItem render={<Link href={ROUTES.SETTINGS} onClick={onNavigate} />} className={MENU_STYLES.ITEM}>
              <Settings className="size-4" aria-hidden="true" />
              Settings
            </DropdownMenuLinkItem>

            {canManageStaff && (
              <DropdownMenuLinkItem render={<Link href={ROUTES.STAFF} onClick={onNavigate} />} className={MENU_STYLES.ITEM}>
                <Users className="size-4" aria-hidden="true" />
                Staff & shifts
              </DropdownMenuLinkItem>
            )}

            <DropdownMenuItem onClick={onSignOut} className={cn(MENU_STYLES.ITEM, "font-semibold")}>
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
