"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  DashboardHome,
  DashboardHomeSkeleton,
  type IActivityItem,
  type ILowStockItem,
  type ISetupTask,
  type ITodaySummary,
  type TQuickActionId,
} from "@/components/dashboard";
import { useAuditLogsQuery } from "@/hooks/use-audit";
import { useLowStockQuery } from "@/hooks/use-inventory";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useOfflineSync } from "@/hooks/use-offline-sync";
import { useProfileQuery } from "@/hooks/use-profile";
import { useDailySalesReportQuery } from "@/hooks/use-reports";
import { useBusinessTypesQuery } from "@/hooks/use-reference";
import { useSyncDevicesQuery, useSyncStatusQuery } from "@/hooks/use-sync";
import {
  useBranchesQuery,
  useBusinessesQuery,
  useChecklistQuery,
  useToggleChecklistTaskMutation,
  useUpdateChecklistMutation,
} from "@/hooks/use-tenancy";
import type { IAuditEntry, IReportFilterParams, TMembershipRole, TRangePreset } from "@/interface";
import {
  can,
  canAccessBackOffice,
  getChecklistTaskRoute,
  humanizeAuditKey,
  isBusinessAdmin,
  latestSyncTime,
  ROUTES,
  SCOPE_ALL_VALUE,
  summarizeDailySales,
  toDeviceSyncStates,
  toRangeQueryParams,
  toServerRangePreset,
  todayRange,
  useScopeStore,
} from "@/lib";
import type { DateRangeValue } from "@/components/ui/date-picker";
import { formatDate, formatDateTime } from "@/lib/utils";

/** Roles that see the Card & MoMo payouts card (they're the ones who can verify the business). */
const PAYOUT_ROLES: TMembershipRole[] = ["owner", "business_administrator"];
/** Branch-bound staff sell and count stock; setting the business up isn't theirs to do. */
const SETUP_ROLES: TMembershipRole[] = ["owner", "business_administrator", "manager"];

/** The task that opens payout verification. */
const PAYOUTS_TASK_ID = "turn_on_payouts";

const EMPTY_TODAY: ITodaySummary = { salesMinor: 0, orders: 0, cashMinor: 0, momoMinor: 0 };
const EMPTY_TASK_IDS: string[] = [];

const MORNING_ENDS_AT_HOUR = 12;
const AFTERNOON_ENDS_AT_HOUR = 17;

function greetingFor(hour: number): string {
  if (hour < MORNING_ENDS_AT_HOUR) return "Good morning";
  if (hour < AFTERNOON_ENDS_AT_HOUR) return "Good afternoon";
  return "Good evening";
}

function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diffSec < 60) return "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function mapAuditEntryToActivityItem(entry: IAuditEntry): IActivityItem {
  const action = entry.action || "";
  let type: IActivityItem["type"] = "sign";
  let tone: IActivityItem["tone"] = "neutral";

  if (action.includes("void") || action.includes("return") || action.includes("refund")) {
    type = "void";
    tone = "danger";
  } else if (action.includes("discount")) {
    type = "disc";
    tone = "warn";
  } else if (action.includes("price") || action.includes("product") || action.includes("catalogue")) {
    type = "price";
    tone = "neutral";
  } else if (action.includes("stock") || action.includes("inventory")) {
    type = "exp";
    tone = "warn";
  } else if (action.includes("shift") || action.includes("drawer")) {
    type = "shift";
    tone = "ok";
  } else if (action.includes("locked") || action.includes("suspended")) {
    type = "sign";
    tone = "danger";
  } else {
    type = "sign";
    tone = "neutral";
  }

  const title = entry.action_label || humanizeAuditKey(action);
  const actor = entry.actor_name || (entry.actor_role ? humanizeAuditKey(entry.actor_role) : "Staff");
  const branch = entry.branch_name ? ` · ${entry.branch_name}` : "";
  const detail = entry.summary ? entry.summary : `${actor}${branch}`;

  return {
    id: entry.id,
    type,
    tone,
    title,
    detail,
    time: formatRelativeTime(entry.server_time),
  };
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

  const [dateRange, setDateRange] = useState<DateRangeValue>(() => todayRange());
  const [rangePreset, setRangePreset] = useState<TRangePreset>("day");
  const dailySalesParams = useMemo<IReportFilterParams>(
    () => ({
      ...toRangeQueryParams(rangePreset, dateRange),
      ...(branchId && branchId !== SCOPE_ALL_VALUE ? { branch_id: branchId } : {}),
    }),
    [rangePreset, dateRange, branchId],
  );
  const dailySalesQuery = useDailySalesReportQuery(dailySalesParams);

  const trendParams = useMemo<IReportFilterParams>(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 6);
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return {
      range_preset: "custom",
      start_date: iso(start),
      end_date: iso(end),
      ...(branchId && branchId !== SCOPE_ALL_VALUE ? { branch_id: branchId } : {}),
    };
  }, [branchId]);
  const trendQuery = useDailySalesReportQuery(trendParams);
  const trendPoints = useMemo(() => {
    const rows = Array.isArray(trendQuery.data) ? trendQuery.data : (trendQuery.data?.data ?? []);
    const byDay = new Map<string, { sales: number; orders: number }>();
    for (const row of rows) {
      const day = String(row.date ?? row.day ?? "").slice(0, 10);
      const current = byDay.get(day) ?? { sales: 0, orders: 0 };
      byDay.set(day, {
        sales: current.sales + (row.total_minor ?? row.net_sales_minor ?? 0),
        orders: current.orders + (row.orders ?? row.sales_count ?? 0),
      });
    }
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      return {
        label: date.toLocaleDateString("en-GB", { weekday: "short" }),
        dateLabel: date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
        todaySalesMinor: byDay.get(key)?.sales ?? 0,
        orders: byDay.get(key)?.orders ?? 0,
      };
    });
  }, [trendQuery.data]);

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

  // The feed shares the Audit Logs query. Every view of the audit log is itself logged, so a
  // small page can be all "viewed" entries: fetch a wider page and trim after filtering.
  const auditLogsQuery = useAuditLogsQuery({ per_page: 50 }, Boolean(businessId));

  const activityItems: IActivityItem[] = useMemo(() => {
    const rawItems = auditLogsQuery.data?.items ?? [];
    const scopedBranchId = branchId && branchId !== SCOPE_ALL_VALUE ? branchId : null;
    return rawItems
      .filter((entry: IAuditEntry) => entry.action !== "audit.logs.viewed")
      .filter((entry: IAuditEntry) => !scopedBranchId || !entry.branch_id || entry.branch_id === scopedBranchId)
      .slice(0, 10)
      .map(mapAuditEntryToActivityItem);
  }, [auditLogsQuery.data, branchId]);

  const todaySummary: ITodaySummary = useMemo(
    () => summarizeDailySales(dailySalesQuery.data),
    [dailySalesQuery.data],
  );

  const hasSalesActivity = todaySummary.salesMinor > 0 || todaySummary.orders > 0;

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

  const businessTypes = useBusinessTypesQuery();
  const taskDefinitions = useMemo(
    () =>
      checklistQuery.data?.tasks ??
      businessTypes.data?.find((type) => type.code === membership?.category)?.checklist ??
      [],
    [checklistQuery.data?.tasks, businessTypes.data, membership?.category],
  );

  // Tasks come from the server (per business type); completion is the only thing computed here
  const tasks: ISetupTask[] = useMemo(() => {
    const doneSet = new Set(completedTaskIds ?? []);
    return taskDefinitions.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      href: getChecklistTaskRoute(task.id),
      done: doneSet.has(task.id) || (task.id === "first_sale" && hasSalesActivity),
      locked: false,
    }));
  }, [taskDefinitions, completedTaskIds, hasSalesActivity]);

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
  const tasksResolving =
    taskDefinitions.length === 0 && (checklistQuery.isLoading || businessTypes.isLoading);
  const isResolving =
    tasksResolving ||
    (!urlView &&
      persistedMode === null &&
      !hasSalesActivity &&
      (checklistQuery.isLoading || (dailySalesQuery.isLoading && !dailySalesQuery.data)));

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

    if (!isAlreadyDone && next.length === taskDefinitions.length && taskDefinitions.length > 0) {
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
      authorities={profile.data?.authorities}
      today={todaySummary}
      trend={trendPoints}
      dateRange={dateRange}
      onDateRangeChange={(range) => {
        setDateRange(range ?? todayRange());
        setRangePreset(range ? "custom" : "day");
      }}
      onRangePresetSelect={(key) => setRangePreset(toServerRangePreset(key))}
      lowStockItems={lowStockItems}
      activityItems={activityItems}
      activityLoading={auditLogsQuery.isLoading}
      activityError={auditLogsQuery.isError}
      tasks={tasks}
      showSetup={
        profile.data?.authorities && profile.data.authorities.length > 0
          ? canAccessBackOffice(profile.data.authorities)
          : (!!membership && SETUP_ROLES.includes(membership.role))
      }
      showPayouts={
        profile.data?.authorities && profile.data.authorities.length > 0
          ? isBusinessAdmin(profile.data.authorities) ||
            can(profile.data.authorities, "compliance.manage") ||
            can(profile.data.authorities, "*")
          : (!!membership && PAYOUT_ROLES.includes(membership.role))
      }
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
