"use client";

import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  DashboardHome,
  type ILowStockItem,
  type ISetupTask,
  type ITodaySummary,
  type TQuickActionId,
} from "@/components/dashboard";
import { useLowStockQuery } from "@/hooks/use-inventory";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useProfileQuery } from "@/hooks/use-profile";
import { useDailySalesReportQuery } from "@/hooks/use-reports";
import {
  useBranchesQuery,
  useBusinessesQuery,
  useChecklistQuery,
  useToggleChecklistTaskMutation,
  useUpdateChecklistMutation,
} from "@/hooks/use-tenancy";
import type { TMembershipRole } from "@/interface";
import { ROUTES, SCOPE_ALL_VALUE, useScopeStore } from "@/lib";
import { formatDate } from "@/lib/utils";

/** Roles that see the Card & MoMo payouts card (they're the ones who can verify the business). */
const PAYOUT_ROLES: TMembershipRole[] = ["owner", "business_administrator"];
/** Branch-bound staff sell and count stock; setting the business up isn't theirs to do. */
const SETUP_ROLES: TMembershipRole[] = ["owner", "business_administrator", "manager"];

/** The task that opens payout verification. */
const PAYOUTS_TASK_ID = "turn_on_payouts";

const SETUP_TASKS_CONFIG = [
  {
    id: "add_product",
    title: "Add your first product",
    description: "Name, price and barcode. Scan it or type it in.",
    href: ROUTES.INVENTORY,
  },
  {
    id: "first_sale",
    title: "Make your first sale",
    description: "Ring it up in cash or MoMo and print the receipt.",
    href: ROUTES.POS,
    dependsOn: "add_product",
  },
  {
    id: "invite_cashier",
    title: "Invite a cashier",
    description: "They sign in with a PIN and only see their branch.",
    href: ROUTES.STAFF,
  },
  {
    id: "connect_printer",
    title: "Connect a receipt printer",
    description: "Any 58 mm or 80 mm Bluetooth or USB thermal printer.",
    href: `${ROUTES.SETTINGS}#dev`,
  },
  {
    id: "turn_on_payouts",
    title: "Turn on card & MoMo payouts",
    description: "Verify your business to settle Paystack payments to your bank.",
    href: ROUTES.PAYOUTS,
  },
] as const;

const EMPTY_TODAY: ITodaySummary = { salesMinor: 0, orders: 0, cashMinor: 0, momoMinor: 0 };

const MORNING_ENDS_AT_HOUR = 12;
const AFTERNOON_ENDS_AT_HOUR = 17;

function greetingFor(hour: number): string {
  if (hour < MORNING_ENDS_AT_HOUR) return "Good morning";
  if (hour < AFTERNOON_ENDS_AT_HOUR) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardPageContent />
    </Suspense>
  );
}

/**
 * Journey 1, screen 4:
 * When a business/branch is fresh (nothing sold yet / checklist incomplete):
 * renders Screen 1 (Fresh store onboarding, welcome card, 4 quick action cards, setup checklist).
 *
 * When the business has data or completed the checklist:
 * renders Screen 2 (Active analytics dashboard with KPIs, sales trend, payment methods, low stock).
 */
function DashboardPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlView = searchParams.get("view");

  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const profile = useProfileQuery();
  const branches = useBranchesQuery(businessId);

  const dailySalesQuery = useDailySalesReportQuery(
    branchId && branchId !== SCOPE_ALL_VALUE ? { branch_id: branchId } : {},
  );

  const lowStockQuery = useLowStockQuery(
    branchId && branchId !== SCOPE_ALL_VALUE ? branchId : undefined,
  );

  const lowStockItems: ILowStockItem[] = useMemo(() => {
    return (lowStockQuery.data ?? []).map((alert) => ({
      id: alert.product_id,
      name: alert.name,
      sku: alert.sku ?? alert.barcode ?? "—",
      onHand: alert.current_stock,
      reorderAt: alert.reorder_threshold,
      isFefo: false,
    }));
  }, [lowStockQuery.data]);

  const todaySummary: ITodaySummary = useMemo(() => {
    const records = dailySalesQuery.data;
    if (!records || records.length === 0) return EMPTY_TODAY;
    const latest = records[records.length - 1];
    return {
      salesMinor: latest.gross_sales_minor ?? 0,
      orders: latest.sales_count ?? 0,
      cashMinor: latest.cash_minor ?? 0,
      momoMinor: latest.momo_minor ?? 0,
    };
  }, [dailySalesQuery.data]);

  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const firstName = profile.data?.name.trim().split(/\s+/)[0] || "there";
  const scopeLabel =
    branchId === SCOPE_ALL_VALUE
      ? "All branches"
      : (branches.data?.find((branch) => branch.id === branchId)?.name ?? "This branch");
  const now = new Date();

  const activeBranchId = branchId && branchId !== SCOPE_ALL_VALUE ? branchId : undefined;
  const checklistQuery = useChecklistQuery(businessId, activeBranchId);
  const toggleTaskMutation = useToggleChecklistTaskMutation();
  const updateChecklistMutation = useUpdateChecklistMutation();

  // Local fallback storage per business and branch for offline tolerance
  const checklistStorageKey = `sk_checklist_${businessId ?? "default"}_${branchId ?? "default"}`;
  const [localCompletedTaskIds, setLocalCompletedTaskIds] = useLocalStorage<string[]>(
    checklistStorageKey,
    [],
  );

  const modeStorageKey = `sk_dash_mode_${businessId ?? "default"}_${branchId ?? "default"}`;
  const [localPersistedMode, setLocalPersistedMode] = useLocalStorage<"fresh" | "active" | null>(
    modeStorageKey,
    null,
  );

  const completedTaskIds = useMemo(() => {
    if (checklistQuery.data?.completed_tasks) {
      return checklistQuery.data.completed_tasks;
    }
    return localCompletedTaskIds ?? [];
  }, [checklistQuery.data?.completed_tasks, localCompletedTaskIds]);

  const persistedMode = useMemo(() => {
    if (checklistQuery.data?.view_mode && checklistQuery.data.view_mode !== "auto") {
      return checklistQuery.data.view_mode;
    }
    return localPersistedMode;
  }, [checklistQuery.data?.view_mode, localPersistedMode]);

  // Compute tasks with active completion status & dependency locking
  const tasks: ISetupTask[] = useMemo(() => {
    const doneSet = new Set(completedTaskIds ?? []);
    return SETUP_TASKS_CONFIG.map((task) => {
      const isDone = doneSet.has(task.id);
      const prerequisiteId = "dependsOn" in task ? task.dependsOn : undefined;
      const isPrerequisiteMet = !prerequisiteId || doneSet.has(prerequisiteId);
      const isLocked = !isDone && !isPrerequisiteMet;

      const prerequisiteTask = prerequisiteId
        ? SETUP_TASKS_CONFIG.find((candidate) => candidate.id === prerequisiteId)
        : undefined;

      return {
        id: task.id,
        title: task.title,
        description: task.description,
        href: task.href,
        dependsOn: prerequisiteId,
        done: isDone,
        locked: isLocked,
        lockReason:
          isLocked && prerequisiteTask
            ? `Requires "${prerequisiteTask.title}"`
            : undefined,
      };
    });
  }, [completedTaskIds]);

  const allTasksDone = tasks.length > 0 && tasks.every((t) => t.done);

  // Determine if Screen 1 (fresh onboarding) or Screen 2 (active analytics) is shown:
  // 1. URL search parameter (?view=fresh or ?view=active) takes top precedence
  // 2. User's explicit manual view choice in localStorage takes second precedence
  // 3. Otherwise: if all checklist tasks are done, show active; otherwise show fresh!
  const isFresh =
    urlView === "fresh"
      ? true
      : urlView === "active"
        ? false
        : persistedMode === "fresh"
          ? true
          : persistedMode === "active"
            ? false
            : !allTasksDone;

  const handleToggleTaskDone = (taskId: string) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    if (targetTask?.locked) {
      toast.warning(targetTask.lockReason ?? "This task is locked by a prerequisite task.");
      return;
    }

    const isAlreadyDone = completedTaskIds.includes(taskId);
    const next = isAlreadyDone
      ? completedTaskIds.filter((id) => id !== taskId)
      : [...completedTaskIds, taskId];

    setLocalCompletedTaskIds(next);

    if (businessId) {
      toggleTaskMutation.mutate({
        businessId,
        payload: {
          task_id: taskId,
          branch_id: activeBranchId,
        },
      });
    }

    if (!isAlreadyDone && next.length === SETUP_TASKS_CONFIG.length) {
      toast.success("All setup tasks complete! Welcome to your sales dashboard.");
      setLocalPersistedMode("active");
      if (businessId) {
        updateChecklistMutation.mutate({
          businessId,
          payload: {
            branch_id: activeBranchId,
            completed_tasks: next,
            view_mode: "active",
          },
        });
      }
    }
  };

  const handleToggleViewMode = (mode: "fresh" | "active") => {
    setLocalPersistedMode(mode);
    if (businessId) {
      updateChecklistMutation.mutate({
        businessId,
        payload: {
          branch_id: activeBranchId,
          completed_tasks: completedTaskIds,
          view_mode: mode,
        },
      });
    }
    if (mode === "active") {
      toast.info("Viewing active sales analytics dashboard");
    } else {
      toast.info("Viewing fresh store onboarding & setup checklist");
    }
  };

  const handleTaskSelect = (taskId: string) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    if (targetTask?.locked) {
      toast.warning(
        targetTask.lockReason
          ? `Please complete "${targetTask.lockReason.replace('Requires "', '').replace('"', '')}" first before opening ${targetTask.title.toLowerCase()}.`
          : "This task is locked until prerequisites are completed."
      );
      return;
    }

    switch (taskId) {
      case "add_product":
        router.push(ROUTES.INVENTORY);
        break;
      case "first_sale":
        router.push(ROUTES.POS);
        break;
      case "invite_cashier":
        router.push(ROUTES.STAFF);
        break;
      case "connect_printer":
        router.push(`${ROUTES.SETTINGS}#dev`);
        break;
      case PAYOUTS_TASK_ID:
        router.push(ROUTES.PAYOUTS);
        break;
      case "reports":
        router.push(ROUTES.REPORTS);
        break;
      case "adjust_stock":
        router.push(ROUTES.INVENTORY);
        break;
      case "rotation":
      case "rota":
        router.push(ROUTES.SHIFTS);
        break;
      default:
        if (targetTask?.href) {
          router.push(targetTask.href);
        } else {
          toast.info("Opening setup task...");
        }
    }
  };

  const handleQuickAction = (id: TQuickActionId) => {
    switch (id) {
      case "new_sale":
        router.push(ROUTES.POS);
        break;
      case "add_product":
      case "receive_stock":
        router.push(ROUTES.INVENTORY);
        break;
      case "print_labels":
        router.push(ROUTES.LABELS);
        break;
    }
  };

  return (
    <DashboardHome
      firstName={firstName}
      greeting={greetingFor(now.getHours())}
      dateLabel={formatDate(now.toISOString())}
      businessName={membership?.name ?? "Your shop"}
      scopeLabel={scopeLabel}
      role={membership?.role ?? "owner"}
      today={todaySummary}
      lowStockItems={lowStockItems}
      tasks={tasks}
      showSetup={!!membership && SETUP_ROLES.includes(membership.role)}
      showPayouts={!!membership && PAYOUT_ROLES.includes(membership.role)}
      isFresh={isFresh}
      onToggleViewMode={handleToggleViewMode}
      onToggleTaskDone={handleToggleTaskDone}
      onTaskSelect={handleTaskSelect}
      onQuickAction={handleQuickAction}
      onStartVerification={() => router.push(ROUTES.PAYOUTS)}
      onViewInventory={() => router.push(ROUTES.INVENTORY)}
    />
  );
}
