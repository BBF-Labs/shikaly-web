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

import { Cowrie } from "@/components/landing/home/cowrie";
import { Skeleton } from "@/components/loader";
import { Button } from "@/components/ui/button";
import { RangePicker } from "@/components/ui/range-picker";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { DatePicker, type DateRangeValue } from "@/components/ui/date-picker";
import type { IAuthority, TMembershipRole } from "@/interface";
import {
  FADE_UP,
  STAGGER_CONTAINER,
  canAccessBackOffice,
  canManagePayouts,
  canManageProducts,
  canSell,
  canViewSalesReports,
  canViewSettings,
  canViewStock,
  classifyDayRange,
  formatDayISO,
  isTillOnly,
} from "@/lib";
import { cn } from "@/lib/utils";

import { ActivityFeedCard, type IActivityItem } from "./activity-feed-card";
import { CashierShiftCard } from "./cashier-shift-card";
import { HomeInsights } from "./home-insights";
import { OperationsStrip } from "./operations-strip";
import { Panel } from "./panel";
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
  authorities?: IAuthority[];
  today: ITodaySummary;
  dateRange: DateRangeValue;
  /** The branch in view ("all" for every branch). */
  branchId: string;
  /** More than one branch is visible, so comparing them means something. */
  compareBranches: boolean;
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
          <Skeleton className="h-9 w-64 rounded-[1rem]" />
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
            className="flex flex-col justify-between rounded-[1rem] border-0 bg-card p-5"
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
        <div className="lg:col-span-2 rounded-[1rem] border-0 bg-card p-5 flex flex-col justify-between h-72">
          <div>
            <Skeleton className="h-4 w-36 rounded" />
            <Skeleton className="mt-1 h-3 w-48 rounded" />
          </div>
          <Skeleton className="h-44 w-full rounded-[1rem]" />
        </div>
        <div className="rounded-[1rem] border-0 bg-card p-5 flex flex-col justify-between h-72">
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
        <div className="lg:col-span-2 rounded-[1rem] border-0 bg-card p-5 h-56">
          <Skeleton className="h-4 w-32 rounded" />
          <div className="mt-4 space-y-3">
            <Skeleton className="h-10 w-full rounded-[1rem]" />
            <Skeleton className="h-10 w-full rounded-[1rem]" />
          </div>
        </div>
        <div className="rounded-[1rem] border-0 bg-card p-5 h-56">
          <Skeleton className="h-4 w-28 rounded" />
          <div className="mt-4 space-y-3">
            <Skeleton className="h-10 w-full rounded-[1rem]" />
            <Skeleton className="h-10 w-full rounded-[1rem]" />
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
  authorities,
  today,
  dateRange,
  branchId,
  compareBranches,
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
  const { hasDrawerShifts } = useBusinessCapabilities();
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

  const isCashier = isTillOnly(authorities);

  // Cashier role: shift-focused view
  if (isCashier) {
    return (
      <motion.div
        variants={reduceMotion ? undefined : STAGGER_CONTAINER}
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        className="flex flex-col gap-6"
      >
        {hasDrawerShifts ? (
          <CashierShiftCard onBackToTill={() => onQuickAction("new_sale")} onCloseShift={onCloseShift} />
        ) : (
          <Panel tone="mint" className="flex flex-col items-start gap-4">
            <h1 className="text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">{greeting}, {firstName}</h1>
            <Button type="button" variant="dark" className="h-12 px-6 text-base" onClick={() => onQuickAction("new_sale")}>
              <ShoppingCart className="size-4" aria-hidden="true" />
              Start selling
            </Button>
          </Panel>
        )}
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
          <div className="relative isolate w-full max-w-full overflow-hidden rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink) sm:p-8 lg:p-10">
            <Cowrie
              fill="var(--lp-mint)"
              slit="var(--lp-ember)"
              className="pointer-events-none absolute -right-16 -bottom-24 -z-10 hidden h-[130%] w-auto rotate-[14deg] sm:block"
            />
            <p className="text-lg font-medium">Welcome, {firstName}</p>
            <h2 className="lp-display mt-3 text-[clamp(2rem,4vw,3.25rem)]">
              Your store is live.<br />
              Let&apos;s make sales.
            </h2>
            <p className="mt-4 max-w-[44ch] text-lg leading-snug">
              {businessName} ({scopeLabel}) can sell right now with cash and manual MoMo. Add card and automatic payouts any time.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                type="button"
                variant="dark"
                className="h-12 px-6 text-base"
                onClick={() => onQuickAction("new_sale")}
              >
                <ShoppingCart className="size-4" aria-hidden="true" />
                Make first sale
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-12 px-6 text-base"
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

  // SCREEN 2: the live dashboard. Every block below shows only with the permission it needs.
  const showSales = canViewSalesReports(authorities);
  const quickActions = [
    canSell(authorities) && { id: "new_sale" as const, label: "New sale", icon: ShoppingCart, primary: true },
    canManageProducts(authorities) && { id: "add_product" as const, label: "Add product", icon: PackagePlus },
    canViewStock(authorities) && { id: "print_labels" as const, label: "Print labels", icon: Printer },
  ].filter(Boolean) as { id: "new_sale" | "add_product" | "print_labels"; label: string; icon: typeof ShoppingCart; primary?: boolean }[];

  return (
    <motion.div
      variants={reduceMotion ? undefined : STAGGER_CONTAINER}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="flex w-full max-w-full min-w-0 flex-col gap-6"
    >
      <motion.header variants={item} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">
            {greeting}, {firstName}
          </h1>
          <p className="mt-2 text-[0.9375rem] text-(--lp-muted)">
            {businessName} · {scopeLabel}
          </p>
        </div>
        {showSales && <RangePicker value={dateRange} onChange={onDateRangeChange} onPresetSelect={onRangePresetSelect} />}
      </motion.header>

      {quickActions.length > 0 && (
        <motion.div variants={item} className="flex flex-wrap gap-2">
          {quickActions.map(({ id, label, icon: Icon, primary }) => (
            <Button key={id} type="button" variant={primary ? "accent" : "outline"} className="h-10 px-4 text-sm" onClick={() => onQuickAction(id)}>
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </Button>
          ))}
          {showSales && (
            <Button type="button" variant="outline" className="h-10 px-4 text-sm" onClick={() => onTaskSelect("reports")}>
              <FileText className="size-4" aria-hidden="true" />
              Reports
            </Button>
          )}
          {canManagePayouts(authorities) && (
            <Button type="button" variant="outline" className="h-10 px-4 text-sm" onClick={onStartVerification}>
              <Wallet className="size-4" aria-hidden="true" />
              Payouts
            </Button>
          )}
        </motion.div>
      )}

      <motion.div variants={item}>
        <HomeInsights authorities={authorities} branchId={branchId} range={dateRange} compareBranches={compareBranches} />
      </motion.div>

      <motion.div variants={item}>
        <OperationsStrip authorities={authorities} lowStockCount={lowStockItems.length} online={sync.online} pendingSync={sync.pendingCount} />
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 gap-2 xl:grid-cols-3">
        {canViewStock(authorities) && (
          <div className="flex min-w-0 flex-col xl:col-span-2">
            <LowStockCard items={lowStockItems} onViewInventory={onViewInventory} className="h-full flex-1" />
          </div>
        )}
        <div className={canViewStock(authorities) ? "flex min-w-0 flex-col gap-2" : "flex min-w-0 flex-col gap-2 xl:col-span-3"}>
          <SyncOfflineCard {...sync} />
          {canViewSettings(authorities) && (
            <ActivityFeedCard authorities={authorities} items={activityItems} isLoading={activityLoading} isError={activityError} />
          )}
        </div>
      </motion.div>

      {showSetup && (
        <motion.div variants={item}>
          <SetupChecklist tasks={tasks} onSelect={onTaskSelect} onToggle={onToggleTaskDone} onCompleteAll={() => onToggleViewMode?.("active")} />
        </motion.div>
      )}
    </motion.div>
  );
}
