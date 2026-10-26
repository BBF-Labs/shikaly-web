"use client";

import { Check, ChevronDown, Layers, MapPin } from "lucide-react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { IBranch } from "@/interface";
import { SCOPE_ALL_VALUE } from "@/lib";
import { cn } from "@/lib/utils";

import { MENU_STYLES } from "./menu-styles";

const ALL_BRANCHES_LABEL = "All branches";

export interface BranchSwitcherProps {
  branches: IBranch[];
  /** A branch id, or `SCOPE_ALL_VALUE` for every branch. */
  activeBranchId: string;
  onSelect: (branchId: string) => void;
  /** Offer "All branches" (owners and business administrators). */
  allowAll: boolean;
  className?: string;
}

/** The header dropdown that changes which branch the dashboard is looking at. */
export function BranchSwitcher({ branches, activeBranchId, onSelect, allowAll, className }: BranchSwitcherProps) {
  const showingAll = allowAll && activeBranchId === SCOPE_ALL_VALUE;
  const active = branches.find((branch) => branch.id === activeBranchId);
  const label = showingAll ? ALL_BRANCHES_LABEL : (active?.name ?? "Choose a branch");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Branch: ${label}. Change branch`}
        className={cn(
          "pressable inline-flex h-10 max-w-full min-w-0 items-center gap-2 rounded-full bg-card px-3.5 font-body text-sm font-semibold text-charcoal shadow-[0_1px_2px_rgb(29_30_27/0.04)] ring-1 ring-charcoal/10 hover:bg-sand focus-visible:ring-4 focus-visible:ring-ember/30 data-[popup-open]:bg-sand",
          className,
        )}
      >
        {showingAll ? (
          <Layers className="size-4 shrink-0 text-ember" aria-hidden="true" />
        ) : (
          <MapPin className="size-4 shrink-0 text-ember" aria-hidden="true" />
        )}
        <span className="truncate">{label}</span>
        <ChevronDown className="size-4 shrink-0 text-stone" aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent className={MENU_STYLES.CONTENT}>
        <p className={MENU_STYLES.LABEL}>Switch branch</p>

        {allowAll && (
          <BranchOption
            selected={showingAll}
            onClick={() => onSelect(SCOPE_ALL_VALUE)}
            icon={<Layers aria-hidden="true" />}
            title={ALL_BRANCHES_LABEL}
            detail={`Totals across ${branches.length} ${branches.length === 1 ? "branch" : "branches"}`}
          />
        )}

        {branches.map((branch) => (
          <BranchOption
            key={branch.id}
            selected={!showingAll && branch.id === activeBranchId}
            onClick={() => onSelect(branch.id)}
            icon={<MapPin aria-hidden="true" />}
            title={branch.name}
            detail={branch.region ?? branch.digital_address ?? undefined}
            isMain={branch.is_main}
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BranchOption({
  selected,
  onClick,
  icon,
  title,
  detail,
  isMain,
}: {
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  detail?: string;
  isMain?: boolean;
}) {
  return (
    <DropdownMenuItem
      onClick={onClick}
      aria-current={selected ? "true" : undefined}
      className={cn(MENU_STYLES.ITEM, selected && "bg-mint/60")}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
          selected ? "bg-mint text-mint-ink" : "bg-sand text-stone",
        )}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-2">
          <span className="truncate font-semibold">{title}</span>
          {isMain && (
            <span className="shrink-0 rounded-full bg-ember-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-ember">
              Main
            </span>
          )}
        </span>
        {detail && <span className="truncate text-xs text-stone">{detail}</span>}
      </span>
      <Check
        className={cn("size-4 shrink-0 text-(--lp-ink)", selected ? "opacity-100" : "opacity-0")}
        aria-hidden="true"
      />
    </DropdownMenuItem>
  );
}
