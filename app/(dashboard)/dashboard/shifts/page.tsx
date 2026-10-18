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
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCurrentShiftQuery, useEndShiftMutation } from "@/hooks/use-shifts";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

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
  const currentShiftQuery = useCurrentShiftQuery();
  const endShiftMutation = useEndShiftMutation();

  const [shifts, setShifts] = useState<ShiftRecord[]>([]);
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
      variance: varianceMinor != null ? `GHS ${(varianceMinor / 100).toFixed(2)}` : null,
      status: s.status === "closed" ? "reviewed" : s.summary ? "pending_review" : "open",
    };
  }, [currentShiftQuery.data]);

  const allShifts = useMemo(() => {
    if (!liveShiftRecord) return shifts;
    const exists = shifts.some((s) => s.id === liveShiftRecord.id);
    return exists ? shifts : [liveShiftRecord, ...shifts];
  }, [liveShiftRecord, shifts]);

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
      setShifts((prev) =>
        prev.map((shift) => (shift.id === id ? { ...shift, status: "reviewed" } : shift))
      );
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

      {/* KPI Cards: Following barcode & label / reports page card design */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Active Shifts (Dark hero card with accent ring) */}
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-forest p-5 text-white shadow-[3px_3px_0_var(--color-charcoal,#10251b)] sm:p-6 flex flex-col justify-between">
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
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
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
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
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
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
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

      {/* Search & Filter Toolbar: Outside of card, sitting directly on page background */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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

        {/* Filters and Buttons beside Search */}
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto shrink-0 justify-end">
          <div className="seg">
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

      {/* The only thing in a card is the table */}
      <Card className="overflow-x-auto p-0" id="shifts-table">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">Cashier &amp; Branch</th>
              <th scope="col">Till</th>
              <th scope="col">Opened</th>
              <th scope="col">Opening Float</th>
              <th scope="col">Expected</th>
              <th scope="col">Counted</th>
              <th scope="col">Variance</th>
              <th scope="col">Status</th>
              <th scope="col" className="text-right">Action</th>
            </tr>
          </thead>
            <tbody>
              {filteredShifts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center">
                    <div className="empty border-0 p-0">
                      <div className="tile-dark mb-3">
                        <Clock className="size-7" />
                      </div>
                      <h3 className="font-heading text-xl font-bold text-ink">No shift records found</h3>
                      <p className="text-sm text-muted mt-1">
                        {searchQuery
                          ? `No active or past shifts matching "${searchQuery}".`
                          : "No active or past shifts recorded yet. Open a new till shift to start tracking cashier floats."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredShifts.map((shift) => (
                  <tr key={shift.id}>
                    <td>
                      <div className="font-medium text-ink">{shift.cashierName}</div>
                      <div className="text-xs text-muted mt-0.5">{shift.branch}</div>
                    </td>
                    <td className="text-xs text-ink font-medium">{shift.tillName}</td>
                    <td className="mono text-xs text-muted">{shift.openedAt}</td>
                    <td className="mono text-xs text-muted">{shift.openingFloat}</td>
                    <td className="mono text-xs font-semibold text-ink">{shift.expectedCash}</td>
                    <td className="mono text-xs text-ink">
                      {shift.countedCash ? shift.countedCash : <span className="text-muted italic">In drawer</span>}
                    </td>
                    <td>
                      {shift.variance ? (
                        shift.variance.startsWith("-") ? (
                          <span className="mono font-bold text-xs text-red-600 dark:text-red-400">
                            {shift.variance}
                          </span>
                        ) : shift.variance === "GHS 0.00" ? (
                          <span className="mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                            Exact
                          </span>
                        ) : (
                          <span className="mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                            +{shift.variance}
                          </span>
                        )
                      ) : (
                        <span className="text-muted text-xs">—</span>
                      )}
                    </td>
                    <td>
                      {shift.status === "open" && (
                        <span className="chip chip-ok">Live shift</span>
                      )}
                      {shift.status === "pending_review" && (
                        <span className="chip chip-warn">Audit needed</span>
                      )}
                      {shift.status === "reviewed" && (
                        <span className="chip chip-neutral">Reconciled</span>
                      )}
                    </td>
                    <td className="text-right">
                      {shift.status === "pending_review" ? (
                        <Button
                          type="button"
                          variant="accent"
                          size="sm"
                          onClick={() => setSelectedShift(shift)}
                          className="text-xs font-bold"
                        >
                          Review count
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedShift(shift)}
                          className="text-xs font-bold"
                        >
                          Details
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
      </Card>

      {/* Shift Review / Details Modal */}
      {selectedShift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-card border border-stone/20 dark:border-border p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-stone/15 dark:border-border">
              <div>
                <h3 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                  Shift Reconciliation Audit
                </h3>
                <p className="text-xs text-stone dark:text-muted-foreground mt-0.5">
                  Reference: {selectedShift.id} · {selectedShift.branch}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShift(null)}
                className="size-8 rounded-lg grid place-items-center text-stone hover:bg-stone/10 dark:hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-sand/40 dark:bg-muted/30">
                <div>
                  <span className="text-stone dark:text-muted-foreground block text-[11px]">
                    Cashier on Register
                  </span>
                  <span className="font-bold text-sm text-charcoal dark:text-foreground mt-0.5 block">
                    {selectedShift.cashierName}
                  </span>
                </div>
                <div>
                  <span className="text-stone dark:text-muted-foreground block text-[11px]">
                    Till Terminal
                  </span>
                  <span className="font-bold text-sm text-charcoal dark:text-foreground mt-0.5 block">
                    {selectedShift.tillName}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-stone/10 dark:divide-border rounded-xl border border-stone/15 dark:border-border overflow-hidden">
                <div className="p-3 flex justify-between items-center bg-white dark:bg-card">
                  <span className="font-medium text-stone dark:text-muted-foreground">Opening Float</span>
                  <span className="font-mono font-bold text-charcoal dark:text-foreground">
                    {selectedShift.openingFloat}
                  </span>
                </div>
                <div className="p-3 flex justify-between items-center bg-white dark:bg-card">
                  <span className="font-medium text-stone dark:text-muted-foreground">Expected Cash Sales</span>
                  <span className="font-mono font-bold text-charcoal dark:text-foreground">
                    {selectedShift.expectedCash}
                  </span>
                </div>
                <div className="p-3 flex justify-between items-center bg-white dark:bg-card">
                  <span className="font-medium text-stone dark:text-muted-foreground">Blind Counted Cash</span>
                  <span className="font-mono font-bold text-charcoal dark:text-foreground">
                    {selectedShift.countedCash ?? "In progress"}
                  </span>
                </div>
                <div className="p-3 flex justify-between items-center bg-sand/30 dark:bg-muted/20">
                  <span className="font-bold text-charcoal dark:text-foreground">Cash Variance</span>
                  <span
                    className={cn(
                      "font-mono font-black text-sm",
                      selectedShift.variance?.startsWith("-")
                        ? "text-red-600 dark:text-red-400"
                        : "text-emerald-700 dark:text-emerald-400",
                    )}
                  >
                    {selectedShift.variance ?? "Pending close"}
                  </span>
                </div>
              </div>

              {selectedShift.variance?.startsWith("-") && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-300 text-[11px]">
                  <AlertCircle className="size-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>
                    Cashier drawer was short by {selectedShift.variance.replace("-", "")}. Manager approval records this variance into the shift audit ledger.
                  </span>
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-stone/15 dark:border-border flex items-center justify-end gap-2">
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
                  onClick={() => handleApproveShift(selectedShift.id)}
                >
                  Approve Cash-Up
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
