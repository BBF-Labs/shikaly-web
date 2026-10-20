import type {
  INotification,
  INotificationBroadcast,
  INotificationItem,
  IPaymentUpdateBroadcast,
  IRealtimeToast,
  TNotificationSeverity,
  TPaymentUpdateStatus,
  TRealtimeStatus,
} from "@/interface";

import { ROUTES } from "./constants";
import { queryKeys } from "./query-keys";
import { ALL_FILTER_VALUE } from "./utils";

export const NOTIFICATION_POLL_INTERVAL_MS = 30_000;

export const NOTIFICATION_CREATED_EVENT = ".notification.created";
export const PAYMENT_UPDATED_EVENT = ".payment.updated";

const SEEN_NOTIFICATION_LIMIT = 100;
const CRITICAL_TOAST_DURATION_MS = 10_000;

const SEVERITIES: readonly TNotificationSeverity[] = ["info", "success", "warning", "critical"];
const PAYMENT_STATUSES: readonly TPaymentUpdateStatus[] = ["pending", "succeeded", "failed"];

export interface IRealtimeScope {
  userId: string | null;
  businessId: string | null;
  branchId: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function realtimeChannelNames({ userId, businessId, branchId }: IRealtimeScope): string[] {
  const names: string[] = [];
  if (userId) names.push(`user.${userId}`);
  if (businessId) {
    names.push(`business.${businessId}`);
    if (branchId && branchId !== ALL_FILTER_VALUE) names.push(`business.${businessId}.branch.${branchId}`);
  }
  return names;
}

export function shouldResolveRealtimeScope(hydrated: boolean, accessToken: string | null, businessId: string): boolean {
  return hydrated && !!accessToken && businessId !== "";
}

export function deviceChannelName(deviceId: string): string {
  return `device.${deviceId}`;
}

export function parseNotificationBroadcast(payload: unknown): INotificationBroadcast | null {
  if (!isRecord(payload)) return null;
  const { id, type, title, body, severity, data, created_at } = payload;
  if (typeof id !== "string" || id === "") return null;
  if (typeof title !== "string") return null;
  return {
    id,
    type: typeof type === "string" ? type : "",
    title,
    body: typeof body === "string" ? body : "",
    severity: SEVERITIES.includes(severity as TNotificationSeverity) ? (severity as TNotificationSeverity) : "info",
    data: isRecord(data) ? data : null,
    created_at: typeof created_at === "string" ? created_at : "",
  };
}

export function parsePaymentUpdateBroadcast(payload: unknown): IPaymentUpdateBroadcast | null {
  if (!isRecord(payload)) return null;
  const { transaction_id, order_id, status, amount_minor, currency } = payload;
  if (typeof transaction_id !== "string" || typeof order_id !== "string") return null;
  if (!PAYMENT_STATUSES.includes(status as TPaymentUpdateStatus)) return null;
  if (typeof amount_minor !== "number" || typeof currency !== "string") return null;
  return { transaction_id, order_id, status: status as TPaymentUpdateStatus, amount_minor, currency };
}

export function toRealtimeToast(event: INotificationBroadcast): IRealtimeToast {
  const kind: IRealtimeToast["kind"] =
    event.severity === "critical" ? "error" : event.severity === "warning" ? "warning" : event.severity;
  return { kind, title: event.title || "Notification", description: event.body };
}

export function realtimeToastDuration(event: INotificationBroadcast): number | undefined {
  return event.severity === "critical" ? CRITICAL_TOAST_DURATION_MS : undefined;
}

export function bumpUnreadCount(current: { count: number } | undefined): { count: number } {
  return { count: (current?.count ?? 0) + 1 };
}

export function notificationInvalidationKeys() {
  return [queryKeys.notifications.all] as const;
}

export function notificationPollInterval(status: TRealtimeStatus): number | false {
  return status === "connected" ? false : NOTIFICATION_POLL_INTERVAL_MS;
}

export function createSeenTracker(limit: number = SEEN_NOTIFICATION_LIMIT) {
  const seen = new Set<string>();
  return {
    isNew(id: string): boolean {
      if (seen.has(id)) return false;
      seen.add(id);
      if (seen.size > limit) {
        const oldest = seen.values().next().value;
        if (oldest !== undefined) seen.delete(oldest);
      }
      return true;
    },
  };
}

function categoryOf(type: string): INotificationItem["category"] {
  if (type.startsWith("pos") || type.startsWith("sales")) return "sales";
  if (type.startsWith("inventory") || type.startsWith("stock")) return "inventory";
  return "payments";
}

export function toNotificationItem(notification: INotification, formatTime: (value: string) => string): INotificationItem {
  const category = categoryOf(notification.type);
  const severity = notification.severity;
  return {
    id: notification.id,
    title: notification.title || "Notification",
    description: notification.body,
    category,
    badge: category.charAt(0).toUpperCase() + category.slice(1),
    badgeTone: severity === "critical" || severity === "warning" ? "warn" : severity === "success" ? "ok" : "neutral",
    timestamp: formatTime(notification.created_at),
    read: Boolean(notification.read_at),
    actionHref: category === "sales" ? ROUTES.SALES : category === "inventory" ? ROUTES.INVENTORY : undefined,
    actionLabel: category === "sales" ? "View Sales" : category === "inventory" ? "View Stock" : undefined,
  };
}
