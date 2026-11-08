import type {
  IApiEnvelope,
  IListNotificationsParams,
  INotification,
  INotificationPreference,
  INotificationUsage,
  IUpdateNotificationPreferencesRequest,
} from "@/interface";
import { NOTIFICATION_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

export async function listNotificationsRequest(params: IListNotificationsParams = {}): Promise<INotification[]> {
  const res = await Axios.get<IApiEnvelope<INotification[]>>(NOTIFICATION_ENDPOINTS.notifications, {
    params,
  });
  return unwrapArray<INotification>(res.data, "items");
}

export async function getUnreadNotificationsCountRequest(): Promise<{ count: number }> {
  const res = await Axios.get<IApiEnvelope<{ count: number }>>(NOTIFICATION_ENDPOINTS.unreadCount);
  return res.data.data;
}

export async function readAllNotificationsRequest(): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(NOTIFICATION_ENDPOINTS.readAll);
  return res.data.data;
}

export async function readNotificationRequest(notificationId: string): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(NOTIFICATION_ENDPOINTS.read(notificationId));
  return res.data.data;
}

export async function getNotificationPreferencesRequest(): Promise<INotificationPreference[]> {
  const res = await Axios.get<IApiEnvelope<INotificationPreference[]>>(NOTIFICATION_ENDPOINTS.preferences);
  return unwrapArray<INotificationPreference>(res.data, "preferences");
}

export async function updateNotificationPreferencesRequest(data: IUpdateNotificationPreferencesRequest): Promise<unknown> {
  const res = await Axios.put<IApiEnvelope<unknown>>(NOTIFICATION_ENDPOINTS.preferences, data);
  return res.data.data;
}

export async function getNotificationUsageRequest(): Promise<INotificationUsage> {
  const res = await Axios.get<IApiEnvelope<INotificationUsage>>(NOTIFICATION_ENDPOINTS.usage);
  return res.data.data;
}

export interface IPushKey {
  enabled: boolean;
  public_key: string;
}

export async function getPushKeyRequest(): Promise<IPushKey> {
  const res = await Axios.get<IApiEnvelope<IPushKey>>(NOTIFICATION_ENDPOINTS.pushKey);
  return res.data.data;
}

export async function savePushSubscriptionRequest(subscription: PushSubscriptionJSON): Promise<void> {
  await Axios.post(NOTIFICATION_ENDPOINTS.pushSubscriptions, subscription);
}

export async function removePushSubscriptionRequest(endpoint: string): Promise<void> {
  await Axios.delete(NOTIFICATION_ENDPOINTS.pushSubscriptions, { data: { endpoint } });
}
