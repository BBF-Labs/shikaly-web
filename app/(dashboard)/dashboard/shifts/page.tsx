"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import React, { useId, useMemo, useState } from "react";

import { Eyebrow } from "@/components/auth";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCurrentShiftQuery, useEndShiftMutation, useShiftsQuery } from "@/hooks/use-shifts";
import { ROUTES, useScopeStore } from "@/lib";
import { cn, formatReferenceCode, formatVariance, parseVariance } from "@/lib/utils";

interface ShiftRecord {
  id: string;
  cashierName: string;
  branch: string;
  tillName: string;
  openedAt: string;
  closedAt: string | null;
  openingFloat: string;
  expectedCash: string;
  countedCash: string | null;
  variance: string | null;
  status: "open" | "reviewed" | "pending_review";
}

export default function ShiftsPage() {
  const branchId = useScopeStore((state) => state.branchId);
  const currentShiftQuery = useCurrentShiftQuery();
  const shiftsQuery = useShiftsQuery(
    branchId && branchId !== "all" ? { branch_id: branchId } : {}
  );
  const endShiftMutation = useEndShiftMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedShift, setSelectedShift] = useState<ShiftRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const searchInputId = useId();

  const liveShiftRecord: ShiftRecord | null = useMemo(() => {
    const s = currentShiftQuery.data;
    if (!s) return null;
    const floatMinor = Number(s.opening_cash_minor ?? 0);
    const expectedMinor = Number(s.summary?.expected_cash_minor ?? floatMinor);
    const countedMinor = s.summary?.counted_cash_minor != null ? Number(s.summary.counted_cash_minor) : null;
    const varianceMinor = s.summary?.cash_difference_minor != null ? Number(s.summary.cash_difference_minor) : null;

    return {
      id: s.id,
      cashierName: s.cashier_name || "Active Cashier",
      branch: "Main Store",
      tillName: s.device_id ? `Till #${s.device_id.slice(-4)}` : "POS Till",
      openedAt: s.opened_at
        ? new Date(s.opened_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "Active",
      closedAt: s.closed_at
        ? new Date(s.closed_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : null,
      openingFloat: `GHS ${(floatMinor / 100).toFixed(2)}`,
      expectedCash: `GHS ${(expectedMinor / 100).toFixed(2)}`,
      countedCash: countedMinor != null ? `GHS ${(countedMinor / 100).toFixed(2)}` : null,
      variance: formatVariance(varianceMinor),
      status: s.status === "closed" ? "reviewed" : s.summary ? "pending_review" : "open",
    };
  }, [currentShiftQuery.data]);

  const historicalShifts = useMemo<ShiftRecord[]>(() => {
    const list = shiftsQuery.data;
    if (!list || !Array.isArray(list)) return [];

    return list.map((s) => {
      const floatMinor = Number(s.opening_cash_minor ?? 0);
      const expectedMinor = Number(
        (s as any).expected_cash_minor ?? (s as any).summary?.expected_cash_minor ?? floatMinor
      );
      const countedMinor =
        (s as any).counted_cash_minor != null
          ? Number((s as any).counted_cash_minor)
          : (s as any).summary?.counted_cash_minor != null
            ? Number((s as any).summary.counted_cash_minor)
            : null;
      const varianceMinor =
        (s as any).discrepancy_minor != null
          ? Number((s as any).discrepancy_minor)
          : (s as any).summary?.cash_difference_minor != null
            ? Number((s as any).summary.cash_difference_minor)
            : null;

      const isLiveOpen = s.status === "open" && !s.closed_at;
      const hasCount = (s as any).summary != null || (s as any).counted_cash_minor != null;

      return {
        id: s.id,
        cashierName: s.cashier_name || "Cashier",
        branch: "Main Store",
        tillName: s.device_id ? `Till #${s.device_id.slice(-4)}` : "POS Till",
        openedAt: s.opened_at
          ? new Date(s.opened_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : "Active",
        closedAt: s.closed_at
          ? new Date(s.closed_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : null,
        openingFloat: `GHS ${(floatMinor / 100).toFixed(2)}`,
        expectedCash: `GHS ${(expectedMinor / 100).toFixed(2)}`,
        countedCash: countedMinor != null ? `GHS ${(countedMinor / 100).toFixed(2)}` : null,
        variance: formatVariance(varianceMinor),
        status: isLiveOpen ? (hasCount ? "pending_review" : "open") : "reviewed",
      };
    });
  }, [shiftsQuery.data]);

  const allShifts = useMemo(() => {
    if (!liveShiftRecord) return historicalShifts;
    const exists = historicalShifts.some((s) => s.id === liveShiftRecord.id);
    if (exists) {
      return historicalShifts.map((s) => (s.id === liveShiftRecord.id ? liveShiftRecord : s));
    }
    return [liveShiftRecord, ...historicalShifts];
  }, [liveShiftRecord, historicalShifts]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleApproveShift = async (id: string) => {
    try {
      const s = currentShiftQuery.data;
      if (liveShiftRecord && liveShiftRecord.id === id && s) {
        await endShiftMutation.mutateAsync({
          shift_id: s.id,
          counted_cash_minor: s.summary?.counted_cash_minor ?? s.opening_cash_minor,
        });
      }
      await shiftsQuery.refetch();
      setSelectedShift(null);
      showToast("Shift cash-up approved and reconciled");
    } catch {
      showToast("Failed to close shift");
    }
  };

  const filteredShifts = useMemo(() => {
    return allShifts.filter((s) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        s.cashierName.toLowerCase().includes(q) ||
        s.branch.toLowerCase().includes(q) ||
        s.tillName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [allShifts, searchQuery, statusFilter]);

  const columns: ColumnDef<ShiftRecord>[] = useMemo(
    () => [
      {
        id: "cashier",
        header: "Cashier & Branch",
        accessorKey: "cashierName",
        sortable: true,
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-ink dark:text-foreground">{row.cashierName}</div>
            <div className="text-xs text-muted dark:text-muted-foreground mt-0.5">{row.branch}</div>
          </div>
        ),
      },
      {
        id: "till",
        header: "Till",
        accessorKey: "tillName",
        cell: ({ row }) => <span className="text-xs font-medium text-ink dark:text-foreground">{row.tillName}</span>,
      },
      {
        id: "opened",
        header: "Opened",
        accessorKey: "openedAt",
        cell: ({ row }) => <span className="font-mono text-xs text-muted dark:text-muted-foreground">{row.openedAt}</span>,
      },
      {
        id: "openingFloat",
        header: "Opening Float",
        accessorKey: "openingFloat",
        cell: ({ row }) => <span className="font-mono text-xs text-muted dark:text-muted-foreground">{row.openingFloat}</span>,
      },
      {
        id: "expected",
        header: "Expected",
        accessorKey: "expectedCash",
        cell: ({ row }) => <span className="font-mono text-xs font-semibold text-ink dark:text-foreground">{row.expectedCash}</span>,
      },
      {
        id: "counted",
        header: "Counted",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-ink dark:text-foreground">
            {row.countedCash ? row.countedCash : <span className="text-muted dark:text-muted-foreground italic">In drawer</span>}
          </span>
        ),
      },
      {
        id: "variance",
        header: "Variance",
        cell: ({ row }) => {
          const parsed = parseVariance(row.variance);
          if (!parsed) return <span className="text-muted dark:text-muted-foreground text-xs">—</span>;
          if (parsed.isZero) {
            return <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">Exact</span>;
          }
          if (parsed.isNegative) {
            return <span className="font-mono font-bold text-xs text-red-600 dark:text-red-400">{parsed.text}</span>;
          }
          return <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">{parsed.text}</span>;
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => (
          <>
            {row.status === "open" && <span className="chip chip-ok font-bold">Live shift</span>}
            {row.status === "pending_review" && <span className="chip chip-warn font-bold">Audit needed</span>}
            {row.status === "reviewed" && <span className="chip chip-neutral font-bold">Reconciled</span>}
          </>
        ),
      },
      {
        id: "actions",
        header: "Action",
        className: "text-right",
        headerClassName: "text-right",
        cell: ({ row }) => (
          <div className="flex justify-end">
            {row.status === "pending_review" ? (
              <Button
                type="button"
                variant="accent"
                size="sm"
                onClick={() => setSelectedShift(row)}
                className="text-xs font-bold"
              >
                Review count
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedShift(row)}
                className="text-xs font-bold"
              >
                Details
              </Button>
            )}
          </div>
        ),
      },
    ],
    []
  );

  const activeShiftsCount = allShifts.filter((s) => s.status === "open").length;
  const pendingAuditCount = allShifts.filter((s) => s.status === "pending_review").length;
  const reconciledTodayCount = allShifts.filter((s) => s.status === "reviewed").length;
  const totalFloat = allShifts.reduce((sum, s) => {
    const num = parseFloat(s.openingFloat.replace(/[^0-9.]/g, ""));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);
  const branchCoverageCount = new Set(allShifts.map((s) => s.branch).filter(Boolean)).size;
  const totalVariance = allShifts.reduce((sum, s) => {
    if (!s.variance) return sum;
    const num = parseFloat(s.variance.replace(/[^0-9.-]/g, ""));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <Eyebrow className="text-ember">Staff &amp; Roles</Eyebrow>
        <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight sm:text-4xl text-charcoal dark:text-foreground">
          Shifts &amp; Rotation
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-stone dark:text-muted-foreground sm:text-[0.9375rem]">
          Track cashier till shifts, opening floats, blind cash-up counts, and cash drawer reconciliations.
        </p>
      </div>

      {/* KPI Cards: Following normalized card radius matching input boxes */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Active Shifts (Dark hero card with accent ring) */}
        <div className="relative isolate overflow-hidden rounded-[12px] bg-forest p-5 text-white shadow-xs sm:p-6 flex flex-col justify-between transition-all duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:hover:shadow-[3px_3px_0_var(--foreground)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full border-2 border-ember opacity-80"
          />
          <div>
            <div className="text-xs font-semibold tracking-wide text-forest-muted uppercase">
              Active Shifts
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight">
              {activeShiftsCount} open tills
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-mint text-mint-ink">
              <Clock className="size-3.5" aria-hidden="true" />
              GHS {totalFloat.toFixed(2)} float handled
            </span>
          </div>
        </div>

        {/* 2. Reconciled Today */}
        <div className="rounded-[12px] border-[1.5px] border-border bg-white dark:bg-card p-5 shadow-xs sm:p-6 flex flex-col justify-between transition-all duration-150 hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Reconciled Today
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {reconciledTodayCount} {reconciledTodayCount === 1 ? "shift" : "shifts"}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-mint text-mint-ink">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Exact match (0 variance)
            </span>
          </div>
        </div>

        {/* 3. Variance to Audit */}
        <div className="rounded-[12px] border-[1.5px] border-border bg-white dark:bg-card p-5 shadow-xs sm:p-6 flex flex-col justify-between transition-all duration-150 hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Variance to Audit
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {totalVariance !== 0
                ? totalVariance < 0
                  ? `-GHS ${Math.abs(totalVariance).toFixed(2)}`
                  : `+GHS ${totalVariance.toFixed(2)}`
                : "GHS 0.00"}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
                pendingAuditCount > 0
                  ? "bg-[#fbefd6] text-[#b7791f]"
                  : "bg-mint text-mint-ink",
              )}
            >
              <AlertCircle className="size-3.5" aria-hidden="true" />
              {pendingAuditCount} awaiting review
            </span>
          </div>
        </div>

        {/* 4. Scheduled Rotation */}
        <div className="rounded-[12px] border-[1.5px] border-border bg-white dark:bg-card p-5 shadow-xs sm:p-6 flex flex-col justify-between transition-all duration-150 hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Branch Coverage
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {branchCoverageCount} {branchCoverageCount === 1 ? "branch" : "branches"}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground">
              <Users className="size-3.5" aria-hidden="true" />
              {branchCoverageCount > 0 ? "All shifts covered" : "No branch shifts"}
            </span>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar: Left-aligned actions and scrollable filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search Input - fills remaining space */}
        <div className="relative min-w-60 flex-1">
          <Input
            id={searchInputId}
            type="search"
            leftIcon={<Search className="size-4" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search shifts by cashier, branch or till…"
          />
        </div>

        {/* Filters and Left-aligned Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="seg max-w-full overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={cn(statusFilter === "all" && "on")}
            >
              All shifts
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("open")}
              className={cn(statusFilter === "open" && "on")}
            >
              Open
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("pending_review")}
              className={cn(statusFilter === "pending_review" && "on")}
            >
              Audit needed
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("reviewed")}
              className={cn(statusFilter === "reviewed" && "on")}
            >
              Reconciled
            </button>
          </div>

          <ButtonLink
            href={ROUTES.POS_SHIFT_OPEN}
            variant="forest"
            size="sm"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>Open new shift</span>
          </ButtonLink>

          <ButtonLink
            href={ROUTES.STAFF}
            variant="outline"
            size="sm"
          >
            <Users className="size-3.5 text-green" aria-hidden="true" />
            <span>Staff roster</span>
          </ButtonLink>
        </div>
      </div>

      {/* Shifts DataTable */}
      <DataTable<ShiftRecord>
        columns={columns}
        data={filteredShifts}
        pageSize={15}
        emptyTitle="No shift records found"
        emptyDescription={
          searchQuery
            ? `No active or past shifts matching "${searchQuery}".`
            : "No active or past shifts recorded yet. Open a new till shift to start tracking cashier floats."
        }
        emptyIcon={<Clock className="size-7" />}
      />

      {/* Shift Review / Details Modal */}
      <Dialog open={selectedShift !== null} onOpenChange={(open) => !open && setSelectedShift(null)}>
        {selectedShift && (
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                Shift Reconciliation Audit
              </DialogTitle>
              <DialogDescription className="text-xs text-stone dark:text-muted-foreground">
                Reference: {formatReferenceCode(selectedShift.id)} · {selectedShift.branch}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-2 space-y-4 text-xs">
              <Card className="grid grid-cols-2 gap-3 p-3.5 bg-sand/30 dark:bg-muted/30 border-border">
                <div>
                  <span className="text-stone dark:text-muted-foreground block text-[11px] font-semibold">
                    Cashier on Register
                  </span>
                  <span className="font-bold text-sm text-charcoal dark:text-foreground mt-0.5 block">
                    {selectedShift.cashierName}
                  </span>
                </div>
                <div>
                  <span className="text-stone dark:text-muted-foreground block text-[11px] font-semibold">
                    Till Terminal
                  </span>
                  <span className="font-bold text-sm text-charcoal dark:text-foreground mt-0.5 block">
                    {selectedShift.tillName}
                  </span>
                </div>
              </Card>

              <Card className="divide-y divide-border overflow-hidden p-0">
                <div className="p-3 flex justify-between items-center bg-card">
                  <span className="font-medium text-stone dark:text-muted-foreground">Opening Float</span>
                  <span className="font-mono font-bold text-charcoal dark:text-foreground">
                    {selectedShift.openingFloat}
                  </span>
                </div>
                <div className="p-3 flex justify-between items-center bg-card">
                  <span className="font-medium text-stone dark:text-muted-foreground">Expected Cash Sales</span>
                  <span className="font-mono font-bold text-charcoal dark:text-foreground">
                    {selectedShift.expectedCash}
                  </span>
                </div>
                <div className="p-3 flex justify-between items-center bg-card">
                  <span className="font-medium text-stone dark:text-muted-foreground">Blind Counted Cash</span>
                  <span className="font-mono font-bold text-charcoal dark:text-foreground">
                    {selectedShift.countedCash ?? "In progress"}
                  </span>
                </div>
                {(() => {
                  const parsed = parseVariance(selectedShift.variance);
                  const isNegative = parsed?.isNegative ?? false;
                  const shortAmount = parsed ? parsed.text.replace(/^[+-]?GHS\s*/, "GHS ") : "GHS 0.00";

                  return (
                    <>
                      <div className="p-3 flex justify-between items-center bg-sand/20 dark:bg-muted/20">
                        <span className="font-bold text-charcoal dark:text-foreground">Cash Variance</span>
                        <span
                          className={cn(
                            "font-mono font-black text-sm",
                            isNegative
                              ? "text-destructive"
                              : "text-forest dark:text-mint",
                          )}
                        >
                          {parsed?.text ?? selectedShift.variance ?? "Pending close"}
                        </span>
                      </div>
                    </>
                  );
                })()}
              </Card>

              {(() => {
                const parsed = parseVariance(selectedShift.variance);
                if (!parsed?.isNegative) return null;
                const shortAmount = parsed.text.replace(/^[+-]?GHS\s*/, "GHS ");

                return (
                  <AlertBanner
                    variant="warning"
                    className="flex items-start gap-2.5 text-xs"
                  >
                    <AlertCircle className="size-4 shrink-0 text-warning mt-0.5" />
                    <span>
                      Cashier drawer was short by {shortAmount}. Manager approval records this variance into the shift audit ledger.
                    </span>
                  </AlertBanner>
                );
              })()}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedShift(null)}
              >
                Close
              </Button>
              {selectedShift.status === "pending_review" && (
                <Button
                  type="button"
                  variant="forest"
                  size="sm"
                  icon={<CheckCircle2 className="size-4" aria-hidden="true" />}
                  onClick={() => handleApproveShift(selectedShift.id)}
                >
                  Approve Cash-Up
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
