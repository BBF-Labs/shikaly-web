"use client";

import { Suspense, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  DashboardHome,
  DashboardHomeSkeleton,
  type ILowStockItem,
  type ISetupTask,
  type ITodaySummary,
  type TQuickActionId,
} from "@/components/dashboard";
import { useLowStockQuery } from "@/hooks/use-inventory";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useOfflineSync } from "@/hooks/use-offline-sync";
import { useProfileQuery } from "@/hooks/use-profile";
import { useDailySalesReportQuery } from "@/hooks/use-reports";
import { useSyncDevicesQuery, useSyncStatusQuery } from "@/hooks/use-sync";
import {
  useBranchesQuery,
  useBusinessesQuery,
  useChecklistQuery,
  useToggleChecklistTaskMutation,
  useUpdateChecklistMutation,
} from "@/hooks/use-tenancy";
import type { TMembershipRole } from "@/interface";
import {
  getChecklistTaskRoute,
  latestSyncTime,
  ROUTES,
  SCOPE_ALL_VALUE,
  toDeviceSyncStates,
  useScopeStore,
} from "@/lib";
import { formatDate, formatDateTime } from "@/lib/utils";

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
    href: ROUTES.DEVICES,
  },
  {
    id: "turn_on_payouts",
    title: "Turn on card & MoMo payouts",
    description: "Verify your business to settle Paystack payments to your bank.",
    href: ROUTES.PAYOUTS,
  },
] as const;

const EMPTY_TODAY: ITodaySummary = { salesMinor: 0, orders: 0, cashMinor: 0, momoMinor: 0 };
const EMPTY_TASK_IDS: string[] = [];

const MORNING_ENDS_AT_HOUR = 12;
const AFTERNOON_ENDS_AT_HOUR = 17;

function greetingFor(hour: number): string {
  if (hour < MORNING_ENDS_AT_HOUR) return "Good morning";
  if (hour < AFTERNOON_ENDS_AT_HOUR) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardHomeSkeleton />}>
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

  const online = useNetworkStatus();
  const offlineSync = useOfflineSync(false);
  const syncStatus = useSyncStatusQuery();
  const syncDevices = useSyncDevicesQuery();
  const syncDeviceStates = useMemo(
    () => toDeviceSyncStates(syncDevices.data ?? [], formatDateTime),
    [syncDevices.data],
  );
  const lastSyncAt = latestSyncTime(
    syncStatus.data?.last_sync_at,
    ...(syncDevices.data ?? []).map((device) => device.last_sync_at),
  );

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
    const response = dailySalesQuery.data;
    if (!response) return EMPTY_TODAY;
    const items = Array.isArray(response) ? response : response.data || [];
    if (items.length === 0) {
      if ("total_sales_minor" in response) {
        return {
          salesMinor: response.total_sales_minor || 0,
          orders: response.total_orders || 0,
          cashMinor: response.cash_minor || 0,
          momoMinor: response.momo_minor || 0,
        };
      }
      return EMPTY_TODAY;
    }
    const latest = items[items.length - 1];
    return {
      salesMinor: (latest as any).total_minor ?? latest.gross_sales_minor ?? 0,
      orders: (latest as any).orders ?? latest.sales_count ?? 0,
      cashMinor: (latest as any).cash_minor ?? 0,
      momoMinor: (latest as any).momo_minor ?? 0,
    };
  }, [dailySalesQuery.data]);

  const hasSalesActivity = useMemo(() => {
    if (todaySummary.salesMinor > 0 || todaySummary.orders > 0) return true;
    const response = dailySalesQuery.data;
    if (!response) return false;
    if ("total_sales_minor" in response && (response.total_sales_minor > 0 || response.total_orders > 0)) {
      return true;
    }
    const items = Array.isArray(response) ? response : response.data || [];
    return items.some(
      (r) =>
        ((r as any).total_minor ?? r.gross_sales_minor ?? 0) > 0 ||
        ((r as any).orders ?? r.sales_count ?? 0) > 0
    );
  }, [todaySummary, dailySalesQuery.data]);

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

  // Local fallback storage per business and branch for offline tolerance & instant synchronous hydration
  const checklistStorageKey = `sk_checklist_${businessId ?? "default"}_${branchId ?? "default"}`;
  const businessChecklistStorageKey = `sk_checklist_${businessId ?? "default"}`;
  const [localCompletedTaskIds, setLocalCompletedTaskIds] = useLocalStorage<string[]>(
    checklistStorageKey,
    EMPTY_TASK_IDS,
  );
  const [businessCompletedTaskIds, setBusinessCompletedTaskIds] = useLocalStorage<string[]>(
    businessChecklistStorageKey,
    EMPTY_TASK_IDS,
  );

  const modeStorageKey = `sk_dash_mode_${businessId ?? "default"}_${branchId ?? "default"}`;
  const businessModeStorageKey = `sk_dash_mode_${businessId ?? "default"}`;
  const [localPersistedMode, setLocalPersistedMode] = useLocalStorage<"fresh" | "active" | null>(
    modeStorageKey,
    null,
  );
  const [businessPersistedMode, setBusinessPersistedMode] = useLocalStorage<"fresh" | "active" | null>(
    businessModeStorageKey,
    null,
  );

  const completedTaskIds = useMemo(() => {
    if (checklistQuery.data?.completed_tasks && checklistQuery.data.completed_tasks.length > 0) {
      return checklistQuery.data.completed_tasks;
    }
    if (localCompletedTaskIds && localCompletedTaskIds.length > 0) {
      return localCompletedTaskIds;
    }
    return businessCompletedTaskIds ?? [];
  }, [checklistQuery.data?.completed_tasks, localCompletedTaskIds, businessCompletedTaskIds]);

  const persistedMode = useMemo(() => {
    if (checklistQuery.data?.view_mode && checklistQuery.data.view_mode !== "auto") {
      return checklistQuery.data.view_mode;
    }
    if (localPersistedMode !== null) {
      return localPersistedMode;
    }
    return businessPersistedMode;
  }, [checklistQuery.data?.view_mode, localPersistedMode, businessPersistedMode]);

  // Compute tasks with active completion status & dependency locking
  const tasks: ISetupTask[] = useMemo(() => {
    const doneSet = new Set(completedTaskIds ?? []);
    return SETUP_TASKS_CONFIG.map((task) => {
      const isDone = doneSet.has(task.id) || (task.id === "first_sale" && hasSalesActivity);
      const prerequisiteId = "dependsOn" in task ? task.dependsOn : undefined;
      const isPrerequisiteMet = !prerequisiteId || doneSet.has(prerequisiteId) || (prerequisiteId === "add_product" && hasSalesActivity);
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
  }, [completedTaskIds, hasSalesActivity]);

  const allTasksDone = tasks.length > 0 && tasks.every((t) => t.done);

  // Sync server checklist tasks into local storage so next visits resolve synchronously
  useEffect(() => {
    if (checklistQuery.data?.completed_tasks && checklistQuery.data.completed_tasks.length > 0) {
      setLocalCompletedTaskIds(checklistQuery.data.completed_tasks);
      setBusinessCompletedTaskIds(checklistQuery.data.completed_tasks);
    }
  }, [checklistQuery.data?.completed_tasks, setLocalCompletedTaskIds, setBusinessCompletedTaskIds]);

  // Sync active view mode into local storage when checklist is completed or store has sales
  useEffect(() => {
    if (checklistQuery.data?.view_mode && checklistQuery.data.view_mode !== "auto") {
      setLocalPersistedMode(checklistQuery.data.view_mode);
      setBusinessPersistedMode(checklistQuery.data.view_mode);
    } else if (allTasksDone || hasSalesActivity) {
      setLocalPersistedMode("active");
      setBusinessPersistedMode("active");
    }
  }, [checklistQuery.data?.view_mode, allTasksDone, hasSalesActivity, setLocalPersistedMode, setBusinessPersistedMode]);

  // Zero Gate FOUC: While evaluating whether this store is fresh or active,
  // never flash the checklist before gate criteria and queries are resolved.
  const isResolving =
    !urlView &&
    persistedMode === null &&
    !hasSalesActivity &&
    (checklistQuery.isLoading || (dailySalesQuery.isLoading && !dailySalesQuery.data));

  // Determine if Screen 1 (fresh onboarding) or Screen 2 (active analytics) is shown:
  // 1. URL search parameter (?view=fresh or ?view=active) takes top precedence
  // 2. User's explicit manual view choice in localStorage takes second precedence
  // 3. Otherwise: if all checklist tasks are done or store has sales, show active; otherwise show fresh!
  const isFresh =
    urlView === "fresh"
      ? true
      : urlView === "active"
        ? false
        : persistedMode === "fresh"
          ? true
          : persistedMode === "active"
            ? false
            : !allTasksDone && !hasSalesActivity;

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
    setBusinessCompletedTaskIds(next);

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
      setBusinessPersistedMode("active");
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
    setBusinessPersistedMode(mode);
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

    const targetRoute = targetTask?.href || getChecklistTaskRoute(taskId);
    if (targetRoute && targetRoute !== ROUTES.DASHBOARD) {
      router.push(targetRoute);
    } else {
      toast.info("Opening setup task...");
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
      isLoading={isResolving}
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
      sync={{
        online,
        syncing: offlineSync.syncing,
        pendingCount: offlineSync.counts.pending,
        attentionCount: offlineSync.counts.failed + offlineSync.counts.conflict,
        lastSyncLabel: lastSyncAt ? formatDateTime(lastSyncAt) : "Never",
        devices: syncDeviceStates,
        loading: syncDevices.isPending && syncDevices.fetchStatus !== "idle",
        onSyncNow: () => void offlineSync.flush(),
      }}
    />
  );
}
