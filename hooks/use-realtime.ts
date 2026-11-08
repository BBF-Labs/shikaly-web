"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IRealtimeSnapshot } from "@/lib/realtime";
import {
  connectRealtime,
  disconnectRealtime,
  getRealtimeSnapshot,
  getServerRealtimeSnapshot,
  subscribeRealtime,
} from "@/lib/realtime";
import {
  bumpUnreadCount,
  createSeenTracker,
  notificationInvalidationKeys,
  NOTIFICATION_CREATED_EVENT,
  parseNotificationBroadcast,
  queryKeys,
  realtimeChannelNames,
  shouldResolveRealtimeScope,
  realtimeToastDuration,
  toRealtimeToast,
  useAuthStore,
  useScopeStore,
} from "@/lib";
import type { TRealtimeStatus } from "@/interface";

export function useRealtimeSnapshot(): IRealtimeSnapshot {
  return useSyncExternalStore(subscribeRealtime, getRealtimeSnapshot, getServerRealtimeSnapshot);
}

export function useRealtimeStatus(): TRealtimeStatus {
  return useRealtimeSnapshot().status;
}

export function useRealtime(enabled = true): TRealtimeStatus {
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);
  const businessId = useScopeStore((state) => state.businessId);
  const scopeBranchId = useScopeStore((state) => state.branchId);
  const { client, status } = useRealtimeSnapshot();
  const [seen] = useState(createSeenTracker);

  const signedIn = enabled && hydrated && !!accessToken;
  const scopeResolved = shouldResolveRealtimeScope(enabled && hydrated, accessToken, businessId);
  const profile = useProfileQuery(scopeResolved);
  const businesses = useBusinessesQuery(scopeResolved);
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const userId = profile.data?.id ?? null;
  const branchId = membership?.branch_id ?? scopeBranchId;
  const channelKey = realtimeChannelNames({
    userId,
    businessId: membership ? businessId : null,
    branchId: membership ? branchId : null,
  }).join("|");

  useEffect(() => {
    connectRealtime(signedIn ? accessToken : null);
  }, [signedIn, accessToken]);

  useEffect(() => disconnectRealtime, []);

  const channelNames = useMemo(() => (channelKey === "" ? [] : channelKey.split("|")), [channelKey]);

  useEffect(() => {
    if (!client || channelNames.length === 0) return;

    const handle = (payload: unknown) => {
      const event = parseNotificationBroadcast(payload);
      if (!event || !seen.isNew(event.id)) return;

      queryClient.setQueryData(queryKeys.notifications.unreadCount(), bumpUnreadCount);
      notificationInvalidationKeys().forEach((queryKey) => {
        void queryClient.invalidateQueries({ queryKey });
      });

      const message = toRealtimeToast(event);
      toast[message.kind](message.title, {
        description: message.description || undefined,
        duration: realtimeToastDuration(event),
      });
    };

    for (const name of channelNames) {
      client.private(name).listen(NOTIFICATION_CREATED_EVENT, handle);
    }
    return () => {
      for (const name of channelNames) client.leave(name);
    };
  }, [client, channelNames, queryClient, seen]);

  return status;
}
