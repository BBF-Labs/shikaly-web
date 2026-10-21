"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { TPayLinkStatus } from "@/interface";
import { PAY_STATUS_POLL_MS, isSettledPayStatus, queryKeys } from "@/lib";
import {
  checkoutPayLinkRequest,
  getPayLinkRequest,
  getPayLinkStatusRequest,
  getOrderTrackingRequest,
  trackOrdersRequest,
} from "@/services/pay.service";

export function usePayLinkQuery(token: string) {
  return useQuery({
    queryKey: queryKeys.pay.link(token),
    queryFn: () => getPayLinkRequest(token),
    enabled: !!token,
    refetchOnWindowFocus: false,
    refetchInterval: (query) => {
      const link = query.state.data;
      if (!link || link.status === "failed" || link.status === "expired") return false;
      return link.status === "paid" && link.receipt_url ? false : 3000;
    },
  });
}

export function usePayLinkStatusQuery(token: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.pay.status(token),
    queryFn: () => getPayLinkStatusRequest(token),
    enabled: enabled && !!token,
    refetchInterval: (query) => {
      const status: TPayLinkStatus | undefined = query.state.data?.status;
      return status && isSettledPayStatus(status) ? false : PAY_STATUS_POLL_MS;
    },
  });
}

export function usePayCheckoutMutation(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkoutPayLinkRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.pay.link(token) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.pay.status(token) });
    },
  });
}

export function usePayTrackMutation() {
  return useMutation({ mutationFn: trackOrdersRequest });
}

export function usePayTrackDetailQuery(track: { order: string; query: string } | null) {
  return useQuery({
    queryKey: ["pay", "track", track?.order, track?.query],
    queryFn: () => getOrderTrackingRequest(track!),
    enabled: !!track,
    refetchOnWindowFocus: false,
    refetchInterval: (query) => (query.state.data?.status === "paid" && query.state.data.receipt_url ? false : 5000),
  });
}
