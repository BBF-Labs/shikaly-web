"use client";

import { MoreHorizontal } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface RowAction {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
}

export interface RowActionsMenuProps {
  /** Names the row for assistive tech: "Actions for REC-2026-0001". */
  label: string;
  actions: RowAction[];
  className?: string;
}

/** The three-dots menu table rows show on phones, in place of their inline action buttons. */
export function RowActionsMenu({
  label,
  actions,
  className,
}: RowActionsMenuProps) {
  if (actions.length === 0) return null;

  return (
    <div
      className={cn("sm:hidden", className)}
      onClick={(event) => event.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              className="size-8 text-stone hover:text-charcoal"
              aria-label={`Actions for ${label}`}
            >
              <MoreHorizontal className="size-4" aria-hidden="true" />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          {actions.map((action) => (
            <DropdownMenuItem
              key={action.label}
              disabled={action.disabled}
              onClick={action.onSelect}
              className={cn(action.destructive && "text-destructive")}
            >
              {action.icon}
              <span>{action.label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
