"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Boxes,
  Calendar,
  FileText,
  PackagePlus,
  Printer,
  RotateCcw,
  ShoppingCart,
  Users,
  Wallet,
} from "lucide-react";

import { Skeleton } from "@/components/loader";
import { Button } from "@/components/ui/button";
import { DatePicker, type DateRangeValue } from "@/components/ui/date-picker";
import type { IAuthority, TMembershipRole } from "@/interface";
import {
  canAccessBackOffice,
  classifyDayRange,
  FADE_UP,
  formatDayISO,
  isBusinessAdmin,
  STAGGER_CONTAINER,
} from "@/lib";
import { cn } from "@/lib/utils";

import { ActivityFeedCard, type IActivityItem } from "./activity-feed-card";
import { CashierShiftCard } from "./cashier-shift-card";
import { KpiCards } from "./kpi-cards";
import { LowStockCard } from "./low-stock-card";
import { PaymentMethodsChart, type IPaymentMethodBreakdown } from "./payment-methods-chart";
import { QuickActions, type TQuickActionId } from "./quick-actions";
import type { ILowStockItem } from "./restock-dialog";
import { SalesTrendChart, type ISalesTrendPoint } from "./sales-trend-chart";
import { SetupChecklist, type ISetupTask } from "./setup-checklist";
import { SyncOfflineCard, type SyncOfflineCardProps } from "./sync-offline-card";
import { type ITodaySummary } from "./today-summary";

export interface DashboardHomeProps {
  /** Daily sales for the last 7 days, oldest first. */
  trend?: ISalesTrendPoint[];
  isLoading?: boolean;
  firstName: string;
  /** "Good morning", from the page's clock. */
  greeting: string;
  /** Today's date, already formatted. */
  dateLabel: string;
  businessName: string;
  /** "All branches" or the branch in view. */
  scopeLabel: string;
  role?: TMembershipRole;
  authorities?: IAuthority[];
  today: ITodaySummary;
  dateRange: DateRangeValue;
  onDateRangeChange: (range: DateRangeValue | undefined) => void;
  onRangePresetSelect: (presetKey: string) => void;
  lowStockItems?: ILowStockItem[];
  activityItems?: IActivityItem[];
  activityLoading?: boolean;
  activityError?: boolean;
  tasks: ISetupTask[];
  /** Show the setup checklist (people who run the business, not branch-bound staff). */
  showSetup: boolean;
  /** Show the Card & MoMo payouts card (owners and business administrators). */
  showPayouts: boolean;
  /** Whether the business/branch is fresh (shows setup/onboarding screen) or active (shows analytics dashboard). */
  isFresh?: boolean;
  onToggleViewMode?: (mode: "fresh" | "active") => void;
  onToggleTaskDone?: (taskId: string) => void;
  onTaskSelect: (taskId: string) => void;
  onQuickAction: (id: TQuickActionId) => void;
  onStartVerification: () => void;
  onViewInventory?: () => void;
  onBackToTill?: () => void;
  onCloseShift?: () => void;
  sync: SyncOfflineCardProps;
}



/**
 * Dashboard suite home: matching the reference UI prototype with live stats, charts,
 * low stock alerts, sync/offline device status, activity feed, and cashier mode.
 */
export function DashboardHomeSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard analytics"
      className="flex flex-col gap-6 w-full max-w-full min-w-0"
    >
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Skeleton className="h-9 w-64 rounded-xl" />
          <Skeleton className="mt-2 h-4 w-48 rounded-lg" />
        </div>
        <Skeleton className="h-9 w-44 rounded-full" />
      </div>

      {/* 2. Quick action buttons */}
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-8 w-24 rounded-lg" />
        <Skeleton className="h-8 w-28 rounded-lg" />
        <Skeleton className="h-8 w-28 rounded-lg" />
        <Skeleton className="h-8 w-20 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>

      {/* 3. KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col justify-between rounded-2xl border-[1.5px] border-border bg-card p-5 shadow-[3px_3px_0_var(--ink)]"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-24 rounded" />
              <Skeleton className="size-4 rounded-full" />
            </div>
            <div className="mt-4">
              <Skeleton className="h-8 w-32 rounded-lg" />
              <Skeleton className="mt-2 h-3 w-20 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* 4. Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border-[1.5px] border-border bg-card p-5 shadow-[3px_3px_0_var(--ink)] flex flex-col justify-between h-72">
          <div>
            <Skeleton className="h-4 w-36 rounded" />
            <Skeleton className="mt-1 h-3 w-48 rounded" />
          </div>
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
        <div className="rounded-2xl border-[1.5px] border-border bg-card p-5 shadow-[3px_3px_0_var(--ink)] flex flex-col justify-between h-72">
          <div>
            <Skeleton className="h-4 w-32 rounded" />
            <Skeleton className="mt-1 h-3 w-40 rounded" />
          </div>
          <div className="flex items-center justify-center py-4">
            <Skeleton className="size-32 rounded-full" />
          </div>
          <Skeleton className="h-4 w-full rounded" />
        </div>
      </div>

      {/* 5. Bottom row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border-[1.5px] border-border bg-card p-5 shadow-[3px_3px_0_var(--ink)] h-56">
          <Skeleton className="h-4 w-32 rounded" />
          <div className="mt-4 space-y-3">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        </div>
        <div className="rounded-2xl border-[1.5px] border-border bg-card p-5 shadow-[3px_3px_0_var(--ink)] h-56">
          <Skeleton className="h-4 w-28 rounded" />
          <div className="mt-4 space-y-3">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        </div>
      </div>
      <span className="sr-only">Loading dashboard analytics</span>
    </div>
  );
}

const DEFAULT_LOW_STOCK_ITEMS: ILowStockItem[] = [];

export function DashboardHome({
  isLoading = false,
  trend = [],
  firstName,
  greeting,
  businessName,
  scopeLabel,
  role = "owner",
  authorities,
  today,
  dateRange,
  onDateRangeChange,
  onRangePresetSelect,
  lowStockItems = DEFAULT_LOW_STOCK_ITEMS,
  activityItems = [],
  activityLoading = false,
  activityError = false,
  tasks,
  showSetup,
  isFresh = false,
  onToggleViewMode,
  onToggleTaskDone,
  onTaskSelect,
  onQuickAction,
  onStartVerification,
  onViewInventory,
  onCloseShift,
  sync,
}: DashboardHomeProps) {
  const reduceMotion = useReducedMotion();
  const item = reduceMotion ? undefined : FADE_UP;

  const range = useMemo(() => classifyDayRange(dateRange), [dateRange]);

  // Compute active range data from live props
  const revenueMinor = today?.salesMinor ?? 0;
  const transactions = today?.orders ?? 0;
  const averageBasketMinor = transactions > 0 ? Math.round(revenueMinor / transactions) : 0;

  const trendData: ISalesTrendPoint[] = trend;

  const paymentMethods: IPaymentMethodBreakdown[] = useMemo(() => [
    { name: "Cash", amountMinor: today?.cashMinor ?? 0, color: "#0b3e26" },
    { name: "Mobile Money", amountMinor: today?.momoMinor ?? 0, color: "#f15a24" },
    {
      name: "Card",
      amountMinor: Math.max(0, (today?.salesMinor ?? 0) - ((today?.cashMinor ?? 0) + (today?.momoMinor ?? 0))),
      color: "#8b8f96",
    },
  ], [today]);

  if (isLoading) {
    return <DashboardHomeSkeleton />;
  }

  const canBackOffice =
    authorities && authorities.length > 0
      ? canAccessBackOffice(authorities)
      : role !== "cashier";
  const isCashier = !canBackOffice;
  const isManager =
    authorities && authorities.length > 0
      ? !isBusinessAdmin(authorities)
      : role === "manager";
  const isOwner =
    authorities && authorities.length > 0
      ? isBusinessAdmin(authorities)
      : (role === "owner" || role === "business_administrator");

  // Cashier role: shift-focused view
  if (isCashier) {
    return (
      <motion.div
        variants={reduceMotion ? undefined : STAGGER_CONTAINER}
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        className="flex flex-col gap-6"
      >
        <CashierShiftCard
          onBackToTill={() => onQuickAction("new_sale")}
          onCloseShift={onCloseShift}
        />
      </motion.div>
    );
  }

  // SCREEN 1: Fresh branch / First-week onboarding view (nothing done or checklist not complete)
  if (isFresh) {
    return (
      <motion.div
        variants={reduceMotion ? undefined : STAGGER_CONTAINER}
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        className="flex flex-col gap-6 w-full max-w-full min-w-0"
      >
        {/* 1. Welcome Card ("Your store is live") */}
        <motion.div variants={item} className="w-full max-w-full min-w-0">
          <div className="card-dark relative isolate overflow-hidden rounded-[24px] bg-[#082a1a] p-5 text-white shadow-[4px_4px_0_#10251b] sm:p-10 w-full max-w-full">
            {/* Accent decorative ring */}
            <span
              aria-hidden="true"
              className="ring pointer-events-none absolute -top-16 -right-12 size-56 rounded-full border-2 border-accent opacity-60"
            />
            {/* Rotated accent square from reference UI */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-12 rounded-[14px] bg-accent -rotate-8 shadow-sm"
              style={{ right: 44, top: 40 }}
            />

            <div>
              <span className="chip bg-[#14553a] text-mint font-bold text-xs">
                Welcome, {firstName}
              </span>
              <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.05]">
                Your store is live.<br className="hidden sm:inline" /> Let&apos;s make <span className="text-accent">sales.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#cfe0d6]">
                {businessName} ({scopeLabel}) can sell right now with cash and manual MoMo. Build your catalogue,
                print receipts, and verify your business any time to turn on card and automatic payouts.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                type="button"
                variant="accent"
                onClick={() => onQuickAction("new_sale")}
              >
                <ShoppingCart className="size-4" aria-hidden="true" />
                Make first sale
              </Button>
              <Button
                type="button"
                variant="outline"
                className="border-white/40 bg-transparent text-white shadow-none hover:border-white hover:bg-white/10 dark:text-white"
                onClick={() => onQuickAction("add_product")}
              >
                <PackagePlus className="size-4" aria-hidden="true" />
                Add products
              </Button>
            </div>
          </div>
        </motion.div>

        {/* 2. Quick Actions Cards (4 large cards) */}
        <motion.div variants={item} className="w-full max-w-full min-w-0">
          <QuickActions onAction={onQuickAction} />
        </motion.div>

        {/* 3. Setup Checklist ("Get set up" - 5 first-week tasks) */}
        {showSetup && (
          <motion.div variants={item} className="w-full max-w-full min-w-0">
            <SetupChecklist
              tasks={tasks}
              onSelect={onTaskSelect}
              onToggle={onToggleTaskDone}
              onCompleteAll={() => onToggleViewMode?.("active")}
            />
          </motion.div>
        )}
      </motion.div>
    );
  }

  // SCREEN 2: Active Store / Live Analytics Dashboard (has data or completed checklist)
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <motion.div
      variants={reduceMotion ? undefined : STAGGER_CONTAINER}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="flex flex-col gap-6 w-full max-w-full min-w-0"
    >
      {/* 1. Page Header & Segmented Range Filter */}
      <motion.div variants={item} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-[2.5rem] leading-[1.05] mb-0">
            {greeting}, {firstName}
          </h1>
          <p className="page-sub text-sm font-medium text-muted mt-1.5">
            {businessName} · {scopeLabel} ·{" "}
            {isOwner ? "Full view" : isManager ? "Operational view" : "Shift summary"}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Calendar className="size-3.5 text-muted" aria-hidden="true" />
            <DatePicker
              mode="range"
              size="sm"
              value={dateRange}
              maxDate={formatDayISO(new Date())}
              placeholder="Pick a date range"
              onChange={(value) => onDateRangeChange(typeof value === "object" ? value : undefined)}
              onPresetSelect={onRangePresetSelect}
            />
          </div>
        </div>
      </motion.div>

      {/* 2. Role-based Quick Actions Bar (Hidden for cashier) */}
      {!isCashier && (
        <motion.div variants={item} className="flex flex-wrap gap-2">
          {isOwner ? (
            <>
              <Button
                type="button"
                variant="accent"
                size="sm"
                onClick={() => onQuickAction("new_sale")}
              >
                <ShoppingCart className="size-3.5" aria-hidden="true" />
                New sale
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onQuickAction("add_product")}
              >
                <PackagePlus className="size-3.5 text-green" aria-hidden="true" />
                Add product
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onQuickAction("print_labels")}
              >
                <Printer className="size-3.5 text-green" aria-hidden="true" />
                Print labels
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onTaskSelect("reports")}
              >
                <FileText className="size-3.5 text-green" aria-hidden="true" />
                Reports
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onStartVerification}
              >
                <Wallet className="size-3.5 text-green" aria-hidden="true" />
                Payouts
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="accent"
                size="sm"
                onClick={() => onQuickAction("new_sale")}
              >
                <ShoppingCart className="size-3.5" aria-hidden="true" />
                New sale
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onQuickAction("receive_stock")}
              >
                <Boxes className="size-3.5 text-green" aria-hidden="true" />
                Start stock count
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onTaskSelect("adjust_stock")}
              >
                <RotateCcw className="size-3.5 text-green" aria-hidden="true" />
                Adjust stock
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onTaskSelect("rotation")}
              >
                <Users className="size-3.5 text-green" aria-hidden="true" />
                Shift rotation
              </Button>
            </>
          )}
        </motion.div>
      )}

      {/* 4. Cashier-only view */}
      {isCashier ? (
        <motion.div variants={item}>
          <CashierShiftCard
            onBackToTill={() => onQuickAction("new_sale")}
            onCloseShift={onCloseShift}
          />
        </motion.div>
      ) : (
        <>
          {/* 5. KPI Row */}
          <motion.div variants={item}>
            <KpiCards
              revenueMinor={revenueMinor}
              revenueChangePct={0}
              transactions={transactions}
              transactionsChangePct={0}
              averageBasketMinor={averageBasketMinor}
              basketChangePct={0}
              role={role}
              authorities={authorities}
            />
          </motion.div>

          {/* 6. Row 2: Sales Trend (2 cols) & Payment Methods (1 col) */}
          <motion.div variants={item} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SalesTrendChart range="week" data={trendData} />
            </div>
            <div>
              <PaymentMethodsChart
                methods={paymentMethods}
                title={isManager ? "Payment methods · branch" : "Payment methods"}
              />
            </div>
          </motion.div>

          {/* 7. Row 3: Low Stock (2 cols) & Sync/Offline + Activity (1 col) */}
          <motion.div variants={item} className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-stretch">
            <div className="lg:col-span-2 flex flex-col min-h-0">
              <LowStockCard
                items={lowStockItems}
                onViewInventory={onViewInventory}
                className="h-full flex-1"
              />
            </div>
            <div className="flex flex-col gap-6">
              <SyncOfflineCard {...sync} />
              <ActivityFeedCard
                role={role}
                authorities={authorities}
                items={activityItems}
                isLoading={activityLoading}
                isError={activityError}
              />
            </div>
          </motion.div>

        </>
      )}
    </motion.div>
  );
}
