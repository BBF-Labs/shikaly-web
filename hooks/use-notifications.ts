"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

import { useRealtimeStatus } from "@/hooks/use-realtime";
import type {
  IListNotificationsParams,
  INotification,
  INotificationItem,
  INotificationUsage,
  IUpdateNotificationPreferencesRequest,
} from "@/interface";
import { notificationPollInterval, queryKeys, toNotificationItem } from "@/lib";
import { formatTime } from "@/lib/utils";
import {
  getNotificationPreferencesRequest,
  getNotificationUsageRequest,
  getUnreadNotificationsCountRequest,
  listNotificationsRequest,
  readAllNotificationsRequest,
  readNotificationRequest,
  updateNotificationPreferencesRequest,
} from "@/services/notifications.service";

export function useNotificationsQuery(params: IListNotificationsParams = {}, enabled = true) {
  return useQuery<INotification[]>({
    queryKey: queryKeys.notifications.list(params as Record<string, unknown>),
    queryFn: () => listNotificationsRequest(params),
    enabled,
  });
}

export function useUnreadNotificationsCountQuery(enabled = true) {
  const status = useRealtimeStatus();
  return useQuery<{ count: number }>({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: () => getUnreadNotificationsCountRequest(),
    enabled,
    refetchInterval: notificationPollInterval(status),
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

export function useNotificationUsageQuery(enabled = true) {
  return useQuery<INotificationUsage>({
    queryKey: queryKeys.notifications.usage(),
    queryFn: () => getNotificationUsageRequest(),
    enabled,
  });
}

export function useUpdateNotificationPreferencesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IUpdateNotificationPreferencesRequest) => updateNotificationPreferencesRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.preferences() });
    },
  });
}

export function useNotificationFeed(enabled = true) {
  const list = useNotificationsQuery({}, enabled);
  const unreadCount = useUnreadNotificationsCountQuery(enabled);
  const readOne = useReadNotificationMutation();
  const readAll = useReadAllNotificationsMutation();

  const items = useMemo<INotificationItem[]>(
    () => (list.data ?? []).map((notification) => toNotificationItem(notification, formatTime)),
    [list.data],
  );

  return {
    items,
    unreadCount: unreadCount.data?.count,
    markRead: (item: INotificationItem) => readOne.mutate(item.id),
    markAllRead: () => readAll.mutate(),
  };
}
