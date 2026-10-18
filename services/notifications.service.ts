import type {
  IApiEnvelope,
  IBroadcastAuthRequest,
  IBroadcastAuthResponse,
  IListNotificationsParams,
  INotification,
  IUpdatePreferencesRequest,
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

export async function getNotificationPreferencesRequest(): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(NOTIFICATION_ENDPOINTS.preferences);
  return res.data.data;
}

export async function updateNotificationPreferencesRequest(data: IUpdatePreferencesRequest): Promise<unknown> {
  const res = await Axios.put<IApiEnvelope<unknown>>(NOTIFICATION_ENDPOINTS.preferences, data);
  return res.data.data;
}

/** `POST /v1/broadcasting/auth` — authorizes client channel subscription for real-time WebSockets. */
export async function authorizeBroadcastChannelRequest(
  body: IBroadcastAuthRequest,
): Promise<IBroadcastAuthResponse> {
  const res = await Axios.post<IApiEnvelope<IBroadcastAuthResponse> | IBroadcastAuthResponse>(
    NOTIFICATION_ENDPOINTS.broadcastAuth,
    body,
  );
  if (res.data && typeof res.data === "object" && "data" in res.data && res.data.data) {
    return res.data.data as IBroadcastAuthResponse;
  }
  return res.data as IBroadcastAuthResponse;
}

