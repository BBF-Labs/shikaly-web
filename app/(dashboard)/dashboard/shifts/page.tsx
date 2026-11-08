"use client";

import { TAB_BUTTON, TAB_OFF, TAB_ON, TAB_STRIP } from "@/components/dashboard/pill-tabs";
import { chipClass } from "@/components/dashboard/status-chip";
import { KpiCard } from "@/components/ui/kpi-card";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  LoaderCircle,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import React, { useId, useMemo, useState } from "react";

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
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useCurrentShiftQuery, useEndShiftMutation, useShiftsPageQuery } from "@/hooks/use-shifts";
import { useBranchesQuery } from "@/hooks/use-tenancy";
import { ROUTES, useScopeStore } from "@/lib";
import { cn, describeVariance, formatReferenceCode } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

interface ShiftRecord {
  id: string;
  cashierName: string;
  branch: string;
  tillName: string;
  openedAt: string;
  closedAt: string | null;
  openingFloatMinor: number;
  expectedCashMinor: number;
  countedCashMinor: number | null;
  varianceMinor: number | null;
  status: "open" | "reviewed" | "pending_review";
}

function ShiftsContent() {
  const { format: formatPrice, formatSigned } = useBusinessCurrency();
  const branchId = useScopeStore((state) => state.branchId);
  const businessId = useScopeStore((state) => state.businessId);
  const branchesQuery = useBranchesQuery(businessId || "");
  const branchNames = useMemo(() => new Map((branchesQuery.data ?? []).map((branch) => [branch.id, branch.name])), [branchesQuery.data]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const { hasDrawerShifts: tracksCash } = useBusinessCapabilities();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const currentShiftQuery = useCurrentShiftQuery();
  const shiftsQuery = useShiftsPageQuery({
    branch_id: branchId && branchId !== "all" ? branchId : undefined,
    status: statusFilter !== "all" ? (statusFilter === "reviewed" ? "closed" : "open") : undefined,
    page,
    per_page: pageSize,
  });
  const endShiftMutation = useEndShiftMutation();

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
      branch: branchNames.get(s.branch_id) ?? "Branch",
      tillName: s.device_id ? `Till #${s.device_id.slice(-4)}` : "POS Till",
      openedAt: s.opened_at
        ? new Date(s.opened_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "Active",
      closedAt: s.closed_at
        ? new Date(s.closed_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : null,
      openingFloatMinor: floatMinor,
      expectedCashMinor: expectedMinor,
      countedCashMinor: countedMinor,
      varianceMinor,
      status: s.status === "closed" ? "reviewed" : s.summary ? "pending_review" : "open",
    };
  }, [currentShiftQuery.data, branchNames]);

  const historicalShifts = useMemo<ShiftRecord[]>(() => {
    const list = shiftsQuery.data?.items ?? (Array.isArray(shiftsQuery.data) ? shiftsQuery.data : []);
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
        branch: branchNames.get(s.branch_id) ?? "Branch",
        tillName: s.device_id ? `Till #${s.device_id.slice(-4)}` : "POS Till",
        openedAt: s.opened_at
          ? new Date(s.opened_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : "Active",
        closedAt: s.closed_at
          ? new Date(s.closed_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : null,
        openingFloatMinor: floatMinor,
        expectedCashMinor: expectedMinor,
        countedCashMinor: countedMinor,
        varianceMinor,
        status: isLiveOpen ? (hasCount ? "pending_review" : "open") : "reviewed",
      };
    });
  }, [shiftsQuery.data, branchNames]);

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
            <div className="font-medium text-ink">{row.cashierName}</div>
            <div className="text-xs text-muted dark:text-(--lp-muted) mt-0.5">{row.branch}</div>
          </div>
        ),
      },
      {
        id: "till",
        header: "Till",
        accessorKey: "tillName",
        cell: ({ row }) => <span className="text-xs font-medium text-ink">{row.tillName}</span>,
      },
      {
        id: "opened",
        header: "Opened",
        accessorKey: "openedAt",
        cell: ({ row }) => <span className="font-mono text-xs text-muted dark:text-(--lp-muted)">{row.openedAt}</span>,
      },
      ...(tracksCash
        ? ([
      {
        id: "openingFloat",
        header: "Opening Float",
        accessorKey: "openingFloatMinor",
        cell: ({ row }) => <span className="font-mono text-xs text-muted dark:text-(--lp-muted)">{formatPrice(row.openingFloatMinor)}</span>,
      },
      {
        id: "expected",
        header: "Expected",
        accessorKey: "expectedCashMinor",
        cell: ({ row }) => <span className="font-mono text-xs font-semibold text-ink">{formatPrice(row.expectedCashMinor)}</span>,
      },
      {
        id: "counted",
        header: "Counted",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-ink">
            {row.countedCashMinor != null ? formatPrice(row.countedCashMinor) : <span className="text-muted dark:text-(--lp-muted) italic">In drawer</span>}
          </span>
        ),
      },
      {
        id: "variance",
        header: "Variance",
        cell: ({ row }) => {
          const parsed = describeVariance(row.varianceMinor);
          if (!parsed) return <span className="text-muted dark:text-(--lp-muted) text-xs">—</span>;
          if (parsed.isZero) {
            return <span className="font-mono font-semibold text-xs text-emerald-600 dark:text-emerald-400">Exact</span>;
          }
          if (parsed.isNegative) {
            return <span className="font-mono font-semibold text-xs text-red-600 dark:text-red-400">{formatSigned(parsed.minor)}</span>;
          }
          return <span className="font-mono font-semibold text-xs text-emerald-600 dark:text-emerald-400">{formatSigned(parsed.minor)}</span>;
        },
      }
          ] as ColumnDef<ShiftRecord>[])
        : ([
      {
        id: "ended",
        header: "Ended",
        cell: ({ row }) => <span className="text-sm text-(--lp-muted)">{row.closedAt ?? "Still open"}</span>,
      }
          ] as ColumnDef<ShiftRecord>[])),
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => (
          <>
            {row.status === "open" && <span className={chipClass("ok")}>{tracksCash ? "Live shift" : "On shift"}</span>}
            {row.status === "pending_review" && <span className={chipClass("warn")}>Audit needed</span>}
            {row.status === "reviewed" && <span className={chipClass("neutral")}>{tracksCash ? "Reconciled" : "Ended"}</span>}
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
                className="text-xs font-semibold"
              >
                Review count
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedShift(row)}
                className="text-xs font-semibold"
              >
                Details
              </Button>
            )}
          </div>
        ),
      },
    ],
    [formatPrice, formatSigned, tracksCash]
  );

  const activeShiftsCount = allShifts.filter((s) => s.status === "open").length;
  const pendingAuditCount = allShifts.filter((s) => s.status === "pending_review").length;
  const reconciledTodayCount = allShifts.filter((s) => s.status === "reviewed").length;
  const totalFloatMinor = allShifts.reduce((sum, s) => sum + s.openingFloatMinor, 0);
  const branchCoverageCount = new Set(allShifts.map((s) => s.branch).filter(Boolean)).size;
  const totalVarianceMinor = allShifts.reduce((sum, s) => sum + (s.varianceMinor ?? 0), 0);

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-[1rem] bg-(--lp-ink) px-4 py-3 text-sm font-semibold text-white animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">
          Shifts &amp; Rotation
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-(--lp-muted) sm:text-[0.9375rem]">
          {tracksCash
            ? "Who worked at which till, when, and how the cash drawer balanced."
            : "Who worked at which till, and when their shift started and ended."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard tone="ember" title="Active shifts" value={`${activeShiftsCount} open tills`} subtext={tracksCash ? `${formatPrice(totalFloatMinor)} float handled` : "On shift right now"} />
        {tracksCash ? (
          <>
            <KpiCard tone="green" title="Reconciled today" value={`${reconciledTodayCount} ${reconciledTodayCount === 1 ? "shift" : "shifts"}`} subtext="Exact match" />
            <KpiCard tone="mint" title="Variance to audit" value={formatSigned(totalVarianceMinor)} subtext={`${pendingAuditCount} awaiting review`} />
          </>
        ) : (
          <KpiCard tone="green" title="Ended shifts" value={`${reconciledTodayCount} ${reconciledTodayCount === 1 ? "shift" : "shifts"}`} subtext="Closed by the cashier" />
        )}
        <KpiCard tone="sand" title="Branch coverage" value={`${branchCoverageCount} ${branchCoverageCount === 1 ? "branch" : "branches"}`} subtext="All shifts covered" />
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
          <div className={cn(TAB_STRIP, "max-w-full overflow-x-auto no-scrollbar")}>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setPage(1);
              }}
              className={cn(TAB_BUTTON, statusFilter === "all" ? TAB_ON : TAB_OFF)}
            >
              All shifts
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("open");
                setPage(1);
              }}
              className={cn(TAB_BUTTON, statusFilter === "open" ? TAB_ON : TAB_OFF)}
            >
              Open
            </button>
            {tracksCash && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("pending_review");
                setPage(1);
              }}
              className={cn(TAB_BUTTON, statusFilter === "pending_review" ? TAB_ON : TAB_OFF)}
            >
              Audit needed
            </button>
            )}
            <button
              type="button"
              onClick={() => {
                setStatusFilter("reviewed");
                setPage(1);
              }}
              className={cn(TAB_BUTTON, statusFilter === "reviewed" ? TAB_ON : TAB_OFF)}
            >
              {tracksCash ? "Reconciled" : "Ended"}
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
        isLoading={shiftsQuery.isLoading}
        currentPage={page}
        pageSize={pageSize}
        totalItems={shiftsQuery.data?.total ?? filteredShifts.length}
        onPageChange={setPage}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(1);
        }}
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
              <DialogTitle className="font-heading text-lg font-semibold text-(--lp-ink)">
                {tracksCash ? "Shift Reconciliation Audit" : "Shift details"}
              </DialogTitle>
              <DialogDescription className="text-xs text-(--lp-muted)">
                Reference: {formatReferenceCode(selectedShift.id)} · {selectedShift.branch}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-2 space-y-4 text-xs">
              <Card className="grid grid-cols-2 gap-3 p-3.5 bg-(--lp-surface) border-border">
                <div>
                  <span className="text-(--lp-muted) block text-[11px] font-semibold">
                    Cashier on Register
                  </span>
                  <span className="font-semibold text-sm text-(--lp-ink) mt-0.5 block">
                    {selectedShift.cashierName}
                  </span>
                </div>
                <div>
                  <span className="text-(--lp-muted) block text-[11px] font-semibold">
                    Till Terminal
                  </span>
                  <span className="font-semibold text-sm text-(--lp-ink) mt-0.5 block">
                    {selectedShift.tillName}
                  </span>
                </div>
              </Card>

              {tracksCash ? (
                <>
              <Card className="divide-y divide-border overflow-hidden p-0">
                <div className="p-3 flex justify-between items-center bg-card">
                  <span className="font-medium text-(--lp-muted)">Opening Float</span>
                  <span className="font-mono font-semibold text-(--lp-ink)">
                    {formatPrice(selectedShift.openingFloatMinor)}
                  </span>
                </div>
                <div className="p-3 flex justify-between items-center bg-card">
                  <span className="font-medium text-(--lp-muted)">Expected Cash Sales</span>
                  <span className="font-mono font-semibold text-(--lp-ink)">
                    {formatPrice(selectedShift.expectedCashMinor)}
                  </span>
                </div>
                <div className="p-3 flex justify-between items-center bg-card">
                  <span className="font-medium text-(--lp-muted)">Blind Counted Cash</span>
                  <span className="font-mono font-semibold text-(--lp-ink)">
                    {selectedShift.countedCashMinor != null ? formatPrice(selectedShift.countedCashMinor) : "In progress"}
                  </span>
                </div>
                {(() => {
                  const parsed = describeVariance(selectedShift.varianceMinor);
                  const isNegative = parsed?.isNegative ?? false;
                  
                  return (
                    <>
                      <div className="p-3 flex justify-between items-center bg-(--lp-surface)">
                        <span className="font-semibold text-(--lp-ink)">Cash Variance</span>
                        <span
                          className={cn(
                            "font-mono font-semibold text-sm",
                            isNegative
                              ? "text-destructive"
                              : "text-(--lp-ink)",
                          )}
                        >
                          {parsed ? formatSigned(parsed.minor) : "Pending close"}
                        </span>
                      </div>
                    </>
                  );
                })()}
              </Card>

              {(() => {
                const parsed = describeVariance(selectedShift.varianceMinor);
                if (!parsed?.isNegative) return null;
                const shortAmount = formatPrice(Math.abs(parsed.minor));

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
                </>
              ) : (
                <Card className="divide-y divide-border overflow-hidden p-0">
                  <div className="flex items-center justify-between bg-(--lp-surface) p-3">
                    <span className="font-medium text-(--lp-muted)">Started</span>
                    <span className="font-semibold text-(--lp-ink)">{selectedShift.openedAt}</span>
                  </div>
                  <div className="flex items-center justify-between bg-(--lp-surface) p-3">
                    <span className="font-medium text-(--lp-muted)">Ended</span>
                    <span className="font-semibold text-(--lp-ink)">{selectedShift.closedAt ?? "Still open"}</span>
                  </div>
                </Card>
              )}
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

export default function ShiftsPage() {
  const { resolved } = useBusinessCapabilities();

  if (!resolved) {
    return (
      <div className="flex w-full justify-center py-24" role="status" aria-busy="true">
        <LoaderCircle className="size-6 animate-spin text-(--lp-muted)" aria-label="Loading" />
      </div>
    );
  }

  return <ShiftsContent />;
}
