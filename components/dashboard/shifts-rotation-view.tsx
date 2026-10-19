"use client";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import React, { useId, useMemo, useState } from "react";

import { Eyebrow } from "@/components/auth";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ROUTES } from "@/lib";
import { cn, parseVariance } from "@/lib/utils";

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

export interface ShiftsRotationViewProps {
  shifts?: ShiftRecord[];
  className?: string;
}

export function ShiftsRotationView({
  shifts: shiftsProp = [],
  className,
}: ShiftsRotationViewProps) {
  const [shifts, setShifts] = useState<ShiftRecord[]>(shiftsProp);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedShift, setSelectedShift] = useState<ShiftRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (shiftsProp) {
      setShifts(shiftsProp);
    }
  }, [shiftsProp]);

  const searchInputId = useId();

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleApproveShift = (id: string) => {
    setShifts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "reviewed" } : s))
    );
    setSelectedShift(null);
    showToast("Shift cash-up approved and reconciled");
  };

  const filteredShifts = useMemo(() => {
    return shifts.filter((s) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        s.cashierName.toLowerCase().includes(q) ||
        s.branch.toLowerCase().includes(q) ||
        s.tillName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [shifts, searchQuery, statusFilter]);

  const activeShiftsCount = shifts.filter((s) => s.status === "open").length;
  const pendingAuditCount = shifts.filter((s) => s.status === "pending_review").length;
  const reconciledTodayCount = shifts.filter((s) => s.status === "reviewed").length;
  const totalFloat = shifts.reduce((sum, s) => {
    const num = parseFloat(s.openingFloat.replace(/[^0-9.]/g, ""));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);
  const branchCoverageCount = new Set(shifts.map((s) => s.branch).filter(Boolean)).size;
  const totalVariance = shifts.reduce((sum, s) => {
    if (!s.variance) return sum;
    const num = parseFloat(s.variance.replace(/[^0-9.-]/g, ""));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  return (
    <div className={cn("flex flex-col gap-6 w-full", className)}>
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

      {/* Main Card with Toolbar & Table: Barcode/Labels Card Shell */}
      {/* Search & Filter Toolbar: Outside of card, sitting directly on page background */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search Input - fills remaining space */}
        <div className="relative min-w-60 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone dark:text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search shifts by cashier, branch or till…"
            className="h-11 w-full min-w-0 rounded-full border border-charcoal/15 bg-white pr-4 pl-10 text-sm text-charcoal placeholder:text-stone/70 outline-none transition-all focus:border-charcoal focus:ring-1 focus:ring-charcoal dark:bg-card dark:border-border dark:text-foreground"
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

          <Link
            href={ROUTES.POS_SHIFT_OPEN}
            className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>Open new shift</span>
          </Link>

          <Link
            href={ROUTES.STAFF}
            className="btn btn-sm btn-ghost inline-flex items-center gap-1.5"
          >
            <Users className="size-3.5 text-green" aria-hidden="true" />
            <span>Staff roster</span>
          </Link>
        </div>
      </div>

      {/* The only thing in a card is the table */}
      <section className="card overflow-x-auto" id="shifts-table">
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
                      {(() => {
                        const parsed = parseVariance(shift.variance);
                        if (!parsed) {
                          return <span className="text-muted text-xs">—</span>;
                        }
                        if (parsed.isZero) {
                          return (
                            <span className="mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                              Exact
                            </span>
                          );
                        }
                        if (parsed.isNegative) {
                          return (
                            <span className="mono font-bold text-xs text-red-600 dark:text-red-400">
                              {parsed.text}
                            </span>
                          );
                        }
                        return (
                          <span className="mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                            {parsed.text}
                          </span>
                        );
                      })()}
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
                          size="xs"
                          onClick={() => setSelectedShift(shift)}
                        >
                          Review count
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => setSelectedShift(shift)}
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
      </section>

      {/* Shift Review / Details Modal */}
      <Dialog open={selectedShift !== null} onOpenChange={(open) => !open && setSelectedShift(null)}>
        {selectedShift && (
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                Shift Reconciliation Audit
              </DialogTitle>
              <DialogDescription className="text-xs text-stone dark:text-muted-foreground">
                Shift Audit · {selectedShift.branch} · {selectedShift.tillName}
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
