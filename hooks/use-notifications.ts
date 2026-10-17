"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  getNotificationPreferencesRequest,
  getUnreadNotificationsCountRequest,
  listNotificationsRequest,
  readAllNotificationsRequest,
  readNotificationRequest,
  updateNotificationPreferencesRequest,
} from "@/services/notifications.service";
import type { IListNotificationsParams, IUpdatePreferencesRequest } from "@/interface";

/** Reads user in-app notifications with optional severity filter. */
export function useNotificationsQuery(params: IListNotificationsParams = {}) {
  return useQuery({
    queryKey: queryKeys.notifications.list(params as Record<string, unknown>),
    queryFn: () => listNotificationsRequest(params),
  });
}

/** Reads unread notifications count for header bell badge and alerts. */
export function useUnreadNotificationsCountQuery() {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: () => getUnreadNotificationsCountRequest(),
    refetchInterval: 30000,
  });
}

/** Marks all unread notifications as read. */
export function useReadAllNotificationsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => readAllNotificationsRequest(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

/** Marks a specific notification as read. */
export function useReadNotificationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: string) => readNotificationRequest(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

/** Reads notification delivery channel preferences. */
export function useNotificationPreferencesQuery() {
  return useQuery({
    queryKey: queryKeys.notifications.preferences(),
    queryFn: () => getNotificationPreferencesRequest(),
  });
}

/** Updates user notification delivery preferences per category. */
export function useUpdateNotificationPreferencesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IUpdatePreferencesRequest) => updateNotificationPreferencesRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.preferences() });
    },
  });
}
