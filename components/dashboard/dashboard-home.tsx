"use client";

import { useMemo, useState } from "react";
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

import { Button } from "@/components/ui/button";
import type { TMembershipRole } from "@/interface";
import { FADE_UP, STAGGER_CONTAINER } from "@/lib";
import { cn } from "@/lib/utils";

import { ActivityFeedCard } from "./activity-feed-card";
import { CashierShiftCard } from "./cashier-shift-card";
import { KpiCards } from "./kpi-cards";
import { LowStockCard } from "./low-stock-card";
import { PaymentMethodsChart, type IPaymentMethodBreakdown } from "./payment-methods-chart";
import { QuickActions, type TQuickActionId } from "./quick-actions";
import { SalesTrendChart, type ISalesTrendPoint } from "./sales-trend-chart";
import { SetupChecklist, type ISetupTask } from "./setup-checklist";
import { SyncOfflineCard } from "./sync-offline-card";
import { type ITodaySummary } from "./today-summary";

export interface DashboardHomeProps {
  firstName: string;
  /** "Good morning", from the page's clock. */
  greeting: string;
  /** Today's date, already formatted. */
  dateLabel: string;
  businessName: string;
  /** "All branches" or the branch in view. */
  scopeLabel: string;
  role?: TMembershipRole;
  today: ITodaySummary;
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
}

type TRangeFilter = "today" | "yesterday" | "week" | "custom";

interface IRangeStats {
  revenueMinor: number;
  tx: number;
  basketMinor: number;
  deltas: number[];
  payCashMinor: number;
  payMomoMinor: number;
  payCardMinor: number;
  hourly?: number[];
  yesterdayHourly?: number[];
  daily?: number[];
}

const RANGE_DATA: Record<"today" | "yesterday" | "week", IRangeStats> = {
  today: {
    revenueMinor: 842050,
    tx: 214,
    basketMinor: 3935,
    deltas: [12.4, 8.1, -3.2],
    payCashMinor: 362000,
    payMomoMinor: 379000,
    payCardMinor: 101000,
    hourly: [0, 180, 620, 940, 1120, 880, 760, 990, 1150, 860, 520, 380],
    yesterdayHourly: [0, 150, 540, 860, 1010, 920, 690, 820, 1020, 780, 410, 290],
  },
  yesterday: {
    revenueMinor: 748800,
    tx: 198,
    basketMinor: 3782,
    deltas: [5.0, 4.2, 1.1],
    payCashMinor: 341000,
    payMomoMinor: 312000,
    payCardMinor: 95800,
    hourly: [0, 150, 540, 860, 1010, 920, 690, 820, 1020, 780, 410, 290],
  },
  week: {
    revenueMinor: 5123000,
    tx: 1322,
    basketMinor: 3875,
    deltas: [9.6, 6.8, 2.6],
    payCashMinor: 2210000,
    payMomoMinor: 2240000,
    payCardMinor: 673000,
    daily: [690000, 712000, 748800, 842050, 890000, 920000, 320150],
  },
};

const LOW_STOCK_ITEMS = [
  { id: "1", name: "Paracetamol 500mg (100s)", sku: "PAR-500", onHand: 6, reorderAt: 24, isFefo: true },
  { id: "2", name: "Amoxicillin 250mg caps", sku: "AMX-250", onHand: 3, reorderAt: 20, isFefo: true },
  { id: "3", name: "Vitamin C 1000mg effervescent", sku: "VTC-1K", onHand: 9, reorderAt: 15, isFefo: false },
  { id: "4", name: "ORS sachets (box of 20)", sku: "ORS-20", onHand: 4, reorderAt: 12, isFefo: true },
  { id: "5", name: "Nivea Body Lotion 400ml", sku: "NIV-400", onHand: 2, reorderAt: 6, isFefo: false },
];

const HOURS = ["7a", "8a", "9a", "10a", "11a", "12p", "1p", "2p", "3p", "4p", "5p", "6p"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Dashboard suite home: matching the reference UI prototype with live stats, charts,
 * low stock alerts, sync/offline device status, activity feed, and cashier mode.
 */
export function DashboardHome({
  firstName,
  greeting,
  businessName,
  scopeLabel,
  role = "owner",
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
}: DashboardHomeProps) {
  const reduceMotion = useReducedMotion();
  const item = reduceMotion ? undefined : FADE_UP;

  const [range, setRange] = useState<TRangeFilter>("today");
  const [customDate, setCustomDate] = useState<string>("");

  const isCashier = role === "cashier";
  const isManager = role === "manager";
  const isOwner = role === "owner" || role === "business_administrator";

  // Compute active range data
  const currentRangeKey = range === "custom" ? "week" : range;
  const activeStats = RANGE_DATA[currentRangeKey];
  const scopeScale = scopeLabel === "All branches" ? 1 : 0.45;

  const revenueMinor = Math.round(activeStats.revenueMinor * scopeScale);
  const transactions = Math.round(activeStats.tx * scopeScale);
  const averageBasketMinor = activeStats.basketMinor;

  // Chart data
  const trendData: ISalesTrendPoint[] = useMemo(() => {
    if (range === "week") {
      return DAYS.map((day, idx) => ({
        label: day,
        todaySalesMinor: Math.round((activeStats.daily?.[idx] ?? 0) * scopeScale),
      }));
    }
    return HOURS.map((hour, idx) => ({
      label: hour,
      todaySalesMinor: Math.round((activeStats.hourly?.[idx] ?? 0) * 100 * scopeScale),
      yesterdaySalesMinor:
        range === "today" && activeStats.yesterdayHourly
          ? Math.round((activeStats.yesterdayHourly?.[idx] ?? 0) * 100 * scopeScale)
          : undefined,
    }));
  }, [range, activeStats, scopeScale]);

  const paymentMethods: IPaymentMethodBreakdown[] = useMemo(() => [
    { name: "Cash", amountMinor: Math.round(activeStats.payCashMinor * scopeScale), color: "#0b3e26" },
    { name: "Mobile Money", amountMinor: Math.round(activeStats.payMomoMinor * scopeScale), color: "#f15a24" },
    { name: "Card", amountMinor: Math.round(activeStats.payCardMinor * scopeScale), color: "#8b8f96" },
  ], [activeStats, scopeScale]);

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
        className="flex flex-col gap-6"
      >
        {/* 1. Welcome Card ("Your store is live") */}
        <motion.div variants={item}>
          <div className="card-dark relative isolate overflow-hidden rounded-[24px] bg-[#082a1a] p-6 text-white shadow-[4px_4px_0_#10251b] sm:p-10">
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
        <motion.div variants={item}>
          <QuickActions onAction={onQuickAction} />
        </motion.div>

        {/* 3. Setup Checklist ("Get set up" - 5 first-week tasks) */}
        {showSetup && (
          <motion.div variants={item}>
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
      className="flex flex-col gap-6"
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
          <div className="seg">
            {(["today", "yesterday", "week", "custom"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={cn(range === r && "on")}
              >
                {r === "week" ? "This week" : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          {range === "custom" && (
            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-white px-2 py-1">
              <Calendar className="size-3.5 text-muted" aria-hidden="true" />
              <input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="text-xs font-medium text-ink outline-none bg-transparent"
              />
            </div>
          )}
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
              revenueChangePct={activeStats.deltas[0]}
              transactions={transactions}
              transactionsChangePct={activeStats.deltas[1]}
              averageBasketMinor={averageBasketMinor}
              basketChangePct={activeStats.deltas[2]}
              role={role}
            />
          </motion.div>

          {/* 6. Row 2: Sales Trend (2 cols) & Payment Methods (1 col) */}
          <motion.div variants={item} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SalesTrendChart range={range} data={trendData} />
            </div>
            <div>
              <PaymentMethodsChart
                methods={paymentMethods}
                title={isManager ? "Payment methods · branch" : "Payment methods"}
              />
            </div>
          </motion.div>

          {/* 7. Row 3: Low Stock (2 cols) & Sync/Offline + Activity (1 col) */}
          <motion.div variants={item} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <LowStockCard
                items={LOW_STOCK_ITEMS}
                onViewInventory={onViewInventory}
              />
            </div>
            <div className="flex flex-col gap-6">
              <SyncOfflineCard />
              <ActivityFeedCard role={role} />
            </div>
          </motion.div>

        </>
      )}
    </motion.div>
  );
}
