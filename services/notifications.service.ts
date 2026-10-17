import type {
  IApiEnvelope,
  IListNotificationsParams,
  IUpdatePreferencesRequest,
} from "@/interface";
import { NOTIFICATION_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/notifications` — lists user in-app notifications and alerts. */
export async function listNotificationsRequest(params: IListNotificationsParams = {}): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(NOTIFICATION_ENDPOINTS.notifications, {
    params,
  });
  return unwrapArray(res.data);
}

/** `GET /v1/notifications/unread-count` — gets total unread notifications count for badge. */
export async function getUnreadNotificationsCountRequest(): Promise<{ count: number }> {
  const res = await Axios.get<IApiEnvelope<{ count: number }>>(NOTIFICATION_ENDPOINTS.unreadCount);
  return res.data.data;
}

/** `POST /v1/notifications/read-all` — marks all unread notifications as read. */
export async function readAllNotificationsRequest(): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(NOTIFICATION_ENDPOINTS.readAll);
  return res.data.data;
}

/** `POST /v1/notifications/{id}/read` — marks a single notification as read. */
export async function readNotificationRequest(notificationId: string): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(NOTIFICATION_ENDPOINTS.read(notificationId));
  return res.data.data;
}

/** `GET /v1/notifications/preferences` — retrieves user notification channel preferences. */
export async function getNotificationPreferencesRequest(): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(NOTIFICATION_ENDPOINTS.preferences);
  return res.data.data;
}

/** `PUT /v1/notifications/preferences` — updates notification channels (SMS, email, in-app). */
export async function updateNotificationPreferencesRequest(data: IUpdatePreferencesRequest): Promise<unknown> {
  const res = await Axios.put<IApiEnvelope<unknown>>(NOTIFICATION_ENDPOINTS.preferences, data);
  return res.data.data;
}
