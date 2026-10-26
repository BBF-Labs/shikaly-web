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
          className="pressable flex w-full items-center gap-3 rounded-[1rem] p-2 text-left transition-colors hover:bg-(--lp-raise) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 data-popup-open:bg-(--lp-raise)"
        >
          <UserAvatar
            name={name}
            seed={seed}
            size={34}
            className="ring-1 ring-(--lp-raise) shrink-0"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold leading-tight text-(--lp-ink)">
              {name}
            </span>
            <span className="block truncate text-xs text-(--lp-muted)">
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
          className={cn(
            MENU_STYLES.CONTENT,
            "w-64 border-0 ",
          )}
        >
          <div className="flex items-center gap-3 p-3">
            <UserAvatar name={name} seed={seed} size={40} className="ring-1 ring-black/10" />
            <div className="flex min-w-0 flex-col">
              <p className="truncate text-sm font-semibold text-(--lp-ink)">{name}</p>
              {contact && <p className="truncate text-xs text-(--lp-muted)">{contact}</p>}
              <span className="mt-1 w-fit rounded-full bg-mint px-2 py-0.5 text-[0.6875rem] font-semibold text-mint-ink">
                {roleLabel}
              </span>
            </div>
          </div>

          <div aria-hidden="true" className="mx-2 my-1 h-px bg-(--lp-ink)/10" />

          <DropdownMenuLinkItem
            render={<Link href={ROUTES.PROFILE} onClick={onNavigate} />}
            className={MENU_STYLES.ITEM}
          >
            <User className="size-4 text-(--lp-muted)" aria-hidden="true" />
            Profile & Security
          </DropdownMenuLinkItem>

          <DropdownMenuLinkItem
            render={<Link href={ROUTES.SETTINGS} onClick={onNavigate} />}
            className={MENU_STYLES.ITEM}
          >
            <Settings className="size-4 text-(--lp-muted)" aria-hidden="true" />
            Settings & Account
          </DropdownMenuLinkItem>

          {canManageStaff && (
            <DropdownMenuLinkItem
              render={<Link href={ROUTES.STAFF} onClick={onNavigate} />}
              className={MENU_STYLES.ITEM}
            >
              <Users className="size-4 text-(--lp-muted)" aria-hidden="true" />
              Staff & Shifts
            </DropdownMenuLinkItem>
          )}

          <div aria-hidden="true" className="mx-2 my-1 h-px bg-(--lp-ink)/10" />

          <DropdownMenuItem
            onClick={onSignOut}
            className={cn(
              MENU_STYLES.ITEM,
              "font-semibold text-danger focus:bg-danger/10 focus:text-danger",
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
