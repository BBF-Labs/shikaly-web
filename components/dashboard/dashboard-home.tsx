"use client";

import { motion, useReducedMotion } from "framer-motion";

import { FADE_UP, STAGGER_CONTAINER } from "@/lib";
import { cn } from "@/lib/utils";

import { PayoutsGateCard } from "./payouts-gate-card";
import { QuickActions, type TQuickActionId } from "./quick-actions";
import { SetupChecklist, type ISetupTask } from "./setup-checklist";
import { ShopReadyCard } from "./shop-ready-card";
import { TodaySummary, type ITodaySummary } from "./today-summary";

export interface DashboardHomeProps {
  firstName: string;
  /** "Good morning", from the page's clock. */
  greeting: string;
  /** Today's date, already formatted. */
  dateLabel: string;
  businessName: string;
  /** "All branches" or the branch in view. */
  scopeLabel: string;
  today: ITodaySummary;
  tasks: ISetupTask[];
  /** Show the setup checklist (people who run the business, not branch-bound staff). */
  showSetup: boolean;
  /** Show the Card & MoMo payouts card (owners and business administrators). */
  showPayouts: boolean;
  onTaskSelect: (taskId: string) => void;
  onQuickAction: (id: TQuickActionId) => void;
  onStartVerification: () => void;
}

/** Journey 1's "Dashboard unlocked": a new shop that can trade from its very first visit. */
export function DashboardHome({
  firstName,
  greeting,
  dateLabel,
  businessName,
  scopeLabel,
  today,
  tasks,
  showSetup,
  showPayouts,
  onTaskSelect,
  onQuickAction,
  onStartVerification,
}: DashboardHomeProps) {
  const reduceMotion = useReducedMotion();
  const item = reduceMotion ? undefined : FADE_UP;

  return (
    <motion.div
      variants={reduceMotion ? undefined : STAGGER_CONTAINER}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="flex flex-col gap-5 sm:gap-6"
    >
      <motion.div variants={item} className="flex flex-col gap-1">
        <p className="text-sm font-medium text-stone">{dateLabel}</p>
        <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
          {greeting}, {firstName}
        </h1>
      </motion.div>

      <div
        className={cn(
          "grid gap-5 sm:gap-6",
          (showSetup || showPayouts) && "xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]",
        )}
      >
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
          <motion.div variants={item}>
            <ShopReadyCard
              businessName={businessName}
              onStartSelling={() => onQuickAction("new_sale")}
              onAddProduct={() => onQuickAction("add_product")}
            />
          </motion.div>
          <motion.div variants={item}>
            <TodaySummary summary={today} scopeLabel={scopeLabel} />
          </motion.div>
          <motion.div variants={item}>
            <QuickActions onAction={onQuickAction} />
          </motion.div>
        </div>

        {(showSetup || showPayouts) && (
          <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
            {showSetup && (
              <motion.div variants={item}>
                <SetupChecklist tasks={tasks} onSelect={onTaskSelect} />
              </motion.div>
            )}
            {showPayouts && (
              <motion.div variants={item}>
                <PayoutsGateCard onStartVerification={onStartVerification} />
              </motion.div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
