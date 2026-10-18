"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  IBroadcastAuthRequest,
  IBroadcastAuthResponse,
  IListNotificationsParams,
  INotification,
  IUpdatePreferencesRequest,
} from "@/interface";
import { queryKeys } from "@/lib";
import {
  authorizeBroadcastChannelRequest,
  getNotificationPreferencesRequest,
  getUnreadNotificationsCountRequest,
  listNotificationsRequest,
  readAllNotificationsRequest,
  readNotificationRequest,
  updateNotificationPreferencesRequest,
} from "@/services/notifications.service";

export function useNotificationsQuery(params: IListNotificationsParams = {}) {
  return useQuery<INotification[]>({
    queryKey: queryKeys.notifications.list(params as Record<string, unknown>),
    queryFn: () => listNotificationsRequest(params),
  });
}

export function useUnreadNotificationsCountQuery() {
  return useQuery<{ count: number }>({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: () => getUnreadNotificationsCountRequest(),
    refetchInterval: 30000,
  });
}

export function useReadAllNotificationsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => readAllNotificationsRequest(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useReadNotificationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: string) => readNotificationRequest(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useNotificationPreferencesQuery() {
  return useQuery({
    queryKey: queryKeys.notifications.preferences(),
    queryFn: () => getNotificationPreferencesRequest(),
  });
}

export function useUpdateNotificationPreferencesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IUpdatePreferencesRequest) => updateNotificationPreferencesRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.preferences() });
    },
  });
}

export function useAuthorizeBroadcastChannelMutation() {
  return useMutation<IBroadcastAuthResponse, Error, IBroadcastAuthRequest>({
    mutationFn: (body: IBroadcastAuthRequest) => authorizeBroadcastChannelRequest(body),
  });
}

