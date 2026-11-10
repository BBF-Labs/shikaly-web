"use client";

import { Check, ChevronsUpDown, Pencil, Plus, Search, Store } from "lucide-react";
import { useMemo, useState } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { IBranch, IBusinessMembership } from "@/interface";
import { SCOPE_ALL_VALUE } from "@/lib";
import { cn, initialsFromName } from "@/lib/utils";

import { chipClass } from "./status-chip";

const ALL_BRANCHES_LABEL = "All branches";
const SEARCH_FROM = 6;

export interface BranchBusinessSwitcherProps {
  business: IBusinessMembership;
  businesses: IBusinessMembership[];
  /** The branches this person may switch between. */
  branches: IBranch[];
  /** Currently active branch id or SCOPE_ALL_VALUE */
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
  onSelectBusiness: (businessId: string) => void;
  /** Whether "All branches" is offered (owners and admins with more than one branch). */
  allowAll: boolean;
  /** Pinned to one branch: nothing to switch. */
  isBranchBound?: boolean;
  onAddBranch?: () => void;
  onEditBranch?: (branch: IBranch) => void;
  onCreateBusiness?: () => void;
  branchLimitReached?: boolean;
  align?: "start" | "end" | "center";
  variant?: "header" | "sidebar";
  className?: string;
}

function Row({
  selected,
  onClick,
  leading,
  children,
  trailing,
}: {
  selected?: boolean;
  onClick: () => void;
  leading: React.ReactNode;
  children: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-full py-1.5 pr-4 pl-2 text-left text-[0.9375rem] outline-none transition-[background-color,transform] duration-150 active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
        selected ? "bg-(--lp-mint) font-semibold text-(--lp-mint-ink)" : "hover:bg-(--lp-surface)",
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-(--lp-raise) text-sm font-semibold text-(--lp-ink)">{leading}</span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing}
      {selected && <Check className="size-4 shrink-0" aria-hidden="true" />}
    </button>
  );
}

export function BranchBusinessSwitcher({
  business,
  businesses,
  branches,
  activeBranchId,
  onSelectBranch,
  onSelectBusiness,
  allowAll,
  isBranchBound = false,
  onAddBranch,
  onEditBranch,
  onCreateBusiness,
  branchLimitReached = false,
  align = "start",
  variant = "header",
  className,
}: BranchBusinessSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const showingAll = allowAll && activeBranchId === SCOPE_ALL_VALUE;
  const activeBranch = branches.find((b) => b.id === activeBranchId);
  const displayLabel = showingAll ? ALL_BRANCHES_LABEL : (activeBranch?.name ?? branches[0]?.name ?? business.name);
  const canSwitchBranch = branches.length > 1;
  const canSwitchBusiness = businesses.length > 1 || Boolean(onCreateBusiness);
  const interactive = canSwitchBranch || canSwitchBusiness || Boolean(onAddBranch);
  const query = search.trim().toLowerCase();
  const filteredBranches = useMemo(
    () => (query ? branches.filter((b) => b.name.toLowerCase().includes(query) || b.region?.toLowerCase().includes(query)) : branches),
    [branches, query],
  );
  const filteredBusinesses = useMemo(
    () => (query ? businesses.filter((b) => b.name.toLowerCase().includes(query)) : businesses),
    [businesses, query],
  );
  const showAllOption = allowAll && (!query || ALL_BRANCHES_LABEL.toLowerCase().includes(query));
  const showSearch = branches.length + businesses.length >= SEARCH_FROM;

  const trigger =
    variant === "sidebar" ? (
      <>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--lp-ember) text-sm font-semibold text-(--lp-ember-ink)">
          {initialsFromName(business.name || "Shikaly")}
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate text-[0.9375rem] font-semibold leading-tight">{business.name || "Shikaly"}</span>
          <span className="block truncate text-sm text-(--lp-muted)">{displayLabel}</span>
        </span>
        {interactive && <ChevronsUpDown className="size-4 shrink-0 text-(--lp-muted)" aria-hidden="true" />}
      </>
    ) : (
      <>
        <Store className="size-4 shrink-0" aria-hidden="true" />
        <span className="max-w-[7rem] truncate sm:max-w-[12rem] lg:max-w-[16rem]">{displayLabel}</span>
        {interactive && <ChevronsUpDown className="size-3.5 shrink-0 text-(--lp-muted)" aria-hidden="true" />}
      </>
    );

  const triggerClass =
    variant === "sidebar"
      ? "flex min-w-0 flex-1 items-center gap-3 rounded-[1rem] bg-(--lp-bg) p-2 text-(--lp-ink)"
      : "inline-flex h-10 max-w-full min-w-0 items-center gap-2 rounded-full bg-(--lp-surface) px-4 text-[0.9375rem] font-medium text-(--lp-ink)";

  if (!interactive) {
    return <div className={cn(triggerClass, "cursor-default", className)}>{trigger}</div>;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`${business.name}, ${displayLabel}. Change branch or business`}
        className={cn(
          triggerClass,
          "cursor-pointer outline-none transition-[background-color,transform] duration-150 hover:bg-(--lp-raise) active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
          className,
        )}
      >
        {trigger}
      </PopoverTrigger>

      <PopoverContent
        align={align}
        side="bottom"
        sideOffset={8}
        className="w-[min(22rem,calc(100vw-1.5rem))] rounded-[1.25rem] border-0 bg-(--lp-bg) p-2 text-(--lp-ink) shadow-[0_16px_40px_rgb(20_21_20/0.16)] outline-none"
      >
        {showSearch && (
          <div className="relative mb-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-(--lp-muted)" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search"
              aria-label="Search branches and businesses"
              className="h-11 w-full rounded-full bg-(--lp-surface) pr-4 pl-10 text-[0.9375rem] outline-none placeholder:text-(--lp-muted) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
            />
          </div>
        )}

        {canSwitchBranch ? (
          <section aria-label="Branch">
            <p className="px-3 pt-2 pb-1 text-sm text-(--lp-muted)">Branch</p>
            <div className="flex max-h-56 flex-col gap-0.5 overflow-y-auto">
              {showAllOption && (
                <Row
                  selected={showingAll}
                  leading={<Store className="size-4" aria-hidden="true" />}
                  onClick={() => {
                    onSelectBranch(SCOPE_ALL_VALUE);
                    setOpen(false);
                  }}
                >
                  {ALL_BRANCHES_LABEL}
                </Row>
              )}
              {filteredBranches.map((branch) => (
                <Row
                  key={branch.id}
                  selected={!showingAll && branch.id === activeBranchId}
                  leading={initialsFromName(branch.name)}
                  trailing={branch.is_main ? <span className={chipClass("neutral", "px-2.5 py-0.5 text-xs")}>Main</span> : undefined}
                  onClick={() => {
                    onSelectBranch(branch.id);
                    setOpen(false);
                  }}
                >
                  {branch.name}
                </Row>
              ))}
            </div>
          </section>
        ) : (
          <p className="px-3 py-2 text-[0.9375rem] text-(--lp-muted)">
            {isBranchBound ? (
              <>
                You&apos;re working in <span className="font-semibold text-(--lp-ink)">{displayLabel}</span>. Ask a manager to move you.
              </>
            ) : (
              <>
                <span className="font-semibold text-(--lp-ink)">{displayLabel}</span> is your only branch.
              </>
            )}
          </p>
        )}

        {onEditBranch && activeBranch && (
          <button
            type="button"
            onClick={() => {
              onEditBranch(activeBranch);
              setOpen(false);
            }}
            className="mt-1 flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-full px-4 text-left text-[0.9375rem] text-(--lp-muted) outline-none transition-colors hover:bg-(--lp-surface) hover:text-(--lp-ink) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span className="truncate">Edit {activeBranch.name}</span>
          </button>
        )}

        {onAddBranch && (
          <button
            type="button"
            onClick={() => {
              onAddBranch();
              setOpen(false);
            }}
            className="mt-1 flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-full px-4 text-left text-[0.9375rem] text-(--lp-muted) outline-none transition-colors hover:bg-(--lp-surface) hover:text-(--lp-ink) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add branch{branchLimitReached ? " · plan limit reached" : ""}
          </button>
        )}

        {canSwitchBusiness && (
          <section aria-label="Business" className="mt-2 border-t-0 pt-1">
            <p className="px-3 pt-2 pb-1 text-sm text-(--lp-muted)">Business</p>
            <div className="flex max-h-44 flex-col gap-0.5 overflow-y-auto">
              {filteredBusinesses.map((b) => (
                <Row
                  key={b.id}
                  selected={b.id === business.id}
                  leading={initialsFromName(b.name)}
                  onClick={() => {
                    onSelectBusiness(b.id);
                    setOpen(false);
                  }}
                >
                  {b.name}
                </Row>
              ))}
              {onCreateBusiness && (
                <button
                  type="button"
                  onClick={() => {
                    onCreateBusiness();
                    setOpen(false);
                  }}
                  className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-full px-4 text-left text-[0.9375rem] text-(--lp-muted) outline-none transition-colors hover:bg-(--lp-surface) hover:text-(--lp-ink) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Create new business
                </button>
              )}
            </div>
          </section>
        )}
      </PopoverContent>
    </Popover>
  );
}
