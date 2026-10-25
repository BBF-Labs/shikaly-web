"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ICartOpsRequest } from "@/interface";
import {
  applyCartOpsRequest,
  approveCartSessionRequest,
  cancelCartSessionRequest,
  claimCartSessionRequest,
  completeCartSessionRequest,
  getCartSessionRequest,
  listCartSessionsRequest,
  releaseCartSessionRequest,
  startCartPaymentRequest,
  takeBackCartPaymentRequest,
} from "@/services/cart-sessions.service";

const LIST_KEY = ["cart-sessions"] as const;
const WAITING_POLL_MS = 4000;
const SERVING_POLL_MS = 2500;

export function useCartSessionsQuery(enabled: boolean) {
  return useQuery({ queryKey: LIST_KEY, queryFn: () => listCartSessionsRequest(), enabled, refetchInterval: WAITING_POLL_MS, refetchOnWindowFocus: true });
}

/** Polls one cart being served so the cashier sees the customer's changes within a couple of seconds. */
export function useCartSessionQuery(id: string | null) {
  return useQuery({
    queryKey: [...LIST_KEY, id],
    queryFn: () => getCartSessionRequest(id as string),
    enabled: id !== null,
    refetchInterval: SERVING_POLL_MS,
    refetchIntervalInBackground: true,
    retry: false,
  });
}

function useInvalidatingMutation<TVariables, TResult>(mutationFn: (variables: TVariables) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: LIST_KEY }) });
}

export const useClaimCartSessionMutation = () => useInvalidatingMutation((id: string) => claimCartSessionRequest(id));
export const useReleaseCartSessionMutation = () => useInvalidatingMutation((id: string) => releaseCartSessionRequest(id));
export const useApproveCartSessionMutation = () => useInvalidatingMutation((id: string) => approveCartSessionRequest(id));
export const useStartCartPaymentMutation = () => useInvalidatingMutation((id: string) => startCartPaymentRequest(id));
export const useTakeBackCartPaymentMutation = () => useInvalidatingMutation((id: string) => takeBackCartPaymentRequest(id));
export const useCancelCartSessionMutation = () => useInvalidatingMutation((id: string) => cancelCartSessionRequest(id));
export const useCompleteCartSessionMutation = () => useInvalidatingMutation(({ id, orderId }: { id: string; orderId?: string | null }) => completeCartSessionRequest(id, orderId));

export function useApplyCartOpsMutation() {
  return useMutation({ mutationFn: ({ id, body }: { id: string; body: ICartOpsRequest }) => applyCartOpsRequest(id, body) });
}
