"use client";

import { useMemo, useState } from "react";
import { Search, Store } from "lucide-react";
import Link from "next/link";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { IBranch, IBusinessMembership } from "@/interface";
import { ROUTES, SCOPE_ALL_VALUE } from "@/lib";
import { cn, initialsFromName } from "@/lib/utils";

const ALL_BRANCHES_LABEL = "All branches";

export interface BranchBusinessSwitcherProps {
  /** Currently active business */
  business: IBusinessMembership;
  /** All businesses the user has memberships in */
  businesses: IBusinessMembership[];
  /** Branches of the active business */
  branches: IBranch[];
  /** Currently active branch id or SCOPE_ALL_VALUE */
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
  onSelectBusiness: (businessId: string) => void;
  /** Whether the user can view "All branches" aggregated */
  allowAll: boolean;
  /** Whether the user's role is pinned to a single branch */
  isBranchBound?: boolean;
  onAddBranch?: () => void;
  onCreateBusiness?: () => void;
  /** The plan's branch limit is reached; the add action opens the limit dialog instead. */
  branchLimitReached?: boolean;
  align?: "start" | "end" | "center";
  variant?: "header" | "sidebar";
  className?: string;
}

/**
 * Exact Branch & Business switcher modal/popover from the Shikaly UI reference (SRS §21.3 / Paylead kit).
 * Renders the `.store-btn` or `.ctx-btn` trigger and the tactile `.menu` card-pop dropdown with real-time search.
 */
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

  // Exact reference logic: S.branch() === 'All branches' ? S.business() : S.branch()
  const displayLabel = showingAll
    ? business.name
    : (activeBranch?.name ?? business.name);

  const query = search.trim().toLowerCase();

  const filteredBranches = useMemo(() => {
    if (!query) return branches;
    return branches.filter(
      (b) =>
        b.name.toLowerCase().includes(query) ||
        (b.region && b.region.toLowerCase().includes(query)) ||
        (b.digital_address && b.digital_address.toLowerCase().includes(query)),
    );
  }, [branches, query]);

  const filteredBusinesses = useMemo(() => {
    if (!query) return businesses;
    return businesses.filter(
      (b) =>
        b.name.toLowerCase().includes(query) ||
        (b.business_code && b.business_code.toLowerCase().includes(query)) ||
        (b.category && b.category.toLowerCase().includes(query)),
    );
  }, [businesses, query]);

  const showAllBranchesOption =
    allowAll && (!query || ALL_BRANCHES_LABEL.toLowerCase().includes(query));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {variant === "sidebar" ? (
        <PopoverTrigger
          aria-label={`Store: ${business.name}. Change store or branch`}
          className={cn(
            "ctx-btn pressable flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border border-white/10 bg-white/5 p-2 text-left transition-colors hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-white/30 data-[state=open]:bg-white/15 outline-none cursor-pointer",
            className,
          )}
        >
          <span className="ctx-av flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f15a24] font-display text-xs font-black text-white">
            {initialsFromName(business.name || "Shikaly")}
          </span>
          <div className="min-w-0 flex-1 text-left">
            <p className="truncate text-sm font-bold leading-tight text-white">
              {business.name || "Shikaly Store"}
            </p>
            <p className="truncate text-[0.6875rem] text-[#cfe0d6]">
              {isBranchBound ? "🔒 " : ""}
              {activeBranch?.name ??
                (showingAll ? "All branches" : "Active store")}
            </p>
          </div>
          <span className="text-xs text-[#cfe0d6]/70 pr-1" aria-hidden="true">
            ⇅
          </span>
        </PopoverTrigger>
      ) : (
        <PopoverTrigger
          aria-label={`Branch: ${displayLabel}. Change store or branch`}
          className={cn(
            "store-btn pressable inline-flex h-9 max-w-full min-w-0 items-center gap-1.5 sm:gap-2 rounded-[10px] border border-transparent px-2 sm:px-3 font-body text-[0.85rem] font-semibold text-[#10251b] transition-colors hover:border-[#e6e2db] hover:bg-[#f1eee8] outline-none cursor-pointer",
            className,
          )}
        >
          <Store
            className="size-4 shrink-0 text-[#10251b]"
            aria-hidden="true"
          />
          <span className="truncate max-w-[85px] sm:max-w-[12rem] md:max-w-[14rem] lg:max-w-[18rem]">
            {displayLabel}
          </span>
          <span className="text-xs text-[#6b7570] shrink-0" aria-hidden="true">
            ⇅
          </span>
        </PopoverTrigger>
      )}

      <PopoverContent
        align={align}
        side="bottom"
        sideOffset={8}
        className="menu w-[min(300px,calc(100vw-1.5rem))] rounded-[16px] border-[1.5px] border-[#10251b] bg-white p-1.5 font-body text-[#10251b] shadow-[4px_4px_0_#10251b] outline-none duration-150"
      >
        {/* Search businesses & branches (§21.3) */}
        <div className="relative mb-1 flex items-center">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6b7570]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search businesses…"
            className="w-full rounded-full border border-[#d9d5ce] bg-white py-1.5 pl-9 pr-3 text-xs font-medium text-[#10251b] outline-none transition-all placeholder:text-[#6b7570] focus:border-[#10251b] focus:shadow-[2px_2px_0_#10251b]"
          />
        </div>

        {/* Branch Context Section */}
        {isBranchBound ? (
          <div className="menu-note p-2 text-[0.8rem] text-[#6b7570]">
            You&apos;re assigned to{" "}
            <b className="text-[#10251b]">
              {activeBranch?.name ?? "your branch"}
            </b>
            . Ask a manager to move you.
          </div>
        ) : (
          <>
            <div className="menu-h px-2.5 pt-2 pb-1 text-[0.62rem] font-extrabold uppercase tracking-[0.08em] text-[#6b7570]">
              Branch
            </div>

            <div className="flex max-h-48 flex-col gap-0.5 overflow-y-auto pr-0.5">
              {showAllBranchesOption && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectBranch(SCOPE_ALL_VALUE);
                    setOpen(false);
                  }}
                  className={cn(
                    "menu-i flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left text-[0.86rem] transition-colors hover:bg-[#f1eee8]",
                    showingAll && "on font-bold bg-[#f1eee8]/60",
                  )}
                >
                  <span
                    className="dot size-2 shrink-0 rounded-full"
                    style={{
                      background: showingAll
                        ? "var(--accent, #f15a24)"
                        : "var(--bg-3, #e6e2db)",
                    }}
                    aria-hidden="true"
                  />
                  <span>{ALL_BRANCHES_LABEL}</span>
                </button>
              )}

              {filteredBranches.map((branch) => {
                const isSelected = !showingAll && branch.id === activeBranchId;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => {
                      onSelectBranch(branch.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "menu-i flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left text-[0.86rem] transition-colors hover:bg-[#f1eee8]",
                      isSelected && "on font-bold bg-[#f1eee8]/60",
                    )}
                  >
                    <span
                      className="dot size-2 shrink-0 rounded-full"
                      style={{
                        background: isSelected
                          ? "var(--accent, #f15a24)"
                          : "var(--bg-3, #e6e2db)",
                      }}
                      aria-hidden="true"
                    />
                    <span className="truncate flex-1">{branch.name}</span>
                    {branch.is_main && (
                      <span className="chip chip-neutral ml-auto rounded-full bg-[#f1eee8] px-2 py-0.5 text-[0.68rem] font-bold text-[#3f4a45]">
                        Main
                      </span>
                    )}
                  </button>
                );
              })}

              {onAddBranch && (
                <button
                  type="button"
                  onClick={() => {
                    onAddBranch();
                    setOpen(false);
                  }}
                  className="menu-i muted flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left text-[0.86rem] text-[#6b7570] transition-colors hover:bg-[#f1eee8]"
                >
                  ＋ Add branch
                  {branchLimitReached ? " · plan limit reached" : ""}
                </button>
              )}
            </div>
          </>
        )}

        {/* Separator */}
        <div className="menu-sep my-1.5 h-px bg-[#e6e2db]" />

        {/* Business Context Section */}
        <div className="menu-h px-2.5 pt-1 pb-1 text-[0.62rem] font-extrabold uppercase tracking-[0.08em] text-[#6b7570]">
          Business
        </div>

        <div className="flex max-h-44 flex-col gap-0.5 overflow-y-auto pr-0.5">
          {filteredBusinesses.map((b) => {
            const isCurrent = b.id === business.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  onSelectBusiness(b.id);
                  setOpen(false);
                }}
                className={cn(
                  "menu-i flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left text-[0.86rem] transition-colors hover:bg-[#f1eee8]",
                  isCurrent && "on font-bold bg-[#f1eee8]/60",
                )}
              >
                <span
                  aria-hidden="true"
                  className="mini-av flex size-[22px] shrink-0 items-center justify-center rounded-[6px] bg-[#082a1a] text-[0.6rem] font-extrabold text-white"
                >
                  {initialsFromName(b.name)}
                </span>
                <span className="truncate flex-1">{b.name}</span>
                {isCurrent && (
                  <span className="ml-auto font-bold text-[#082a1a]">✓</span>
                )}
              </button>
            );
          })}

          {onCreateBusiness ? (
            <button
              type="button"
              onClick={() => {
                onCreateBusiness();
                setOpen(false);
              }}
              className="menu-i muted flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left text-[0.86rem] text-[#6b7570] transition-colors hover:bg-[#f1eee8]"
            >
              <span
                aria-hidden="true"
                className="mini-av flex size-[22px] shrink-0 items-center justify-center rounded-[6px] bg-[#f1eee8] text-[0.7rem] font-extrabold text-[#10251b]"
              >
                ＋
              </span>
              <span>Create new business</span>
            </button>
          ) : (
            <Link
              href={ROUTES.PORTAL}
              onClick={() => setOpen(false)}
              className="menu-i muted flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left text-[0.86rem] text-[#6b7570] transition-colors hover:bg-[#f1eee8]"
            >
              <span
                aria-hidden="true"
                className="mini-av flex size-[22px] shrink-0 items-center justify-center rounded-[6px] bg-[#f1eee8] text-[0.7rem] font-extrabold text-[#10251b]"
              >
                ＋
              </span>
              <span>Create new business</span>
            </Link>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
