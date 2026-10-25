"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { IUpdatePaymentOptionsRequest } from "@/interface";
import { getPaymentOptionsRequest, getShiftSettingsRequest, updatePaymentOptionsRequest, updateShiftSettingsRequest } from "@/services/payment-options.service";

const PAYMENT_OPTIONS_KEY = ["payment-options"] as const;

export function usePaymentOptionsQuery(enabled: boolean) {
  return useQuery({ queryKey: PAYMENT_OPTIONS_KEY, queryFn: getPaymentOptionsRequest, enabled, retry: false });
}

export function useUpdatePaymentOptionsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: IUpdatePaymentOptionsRequest) => updatePaymentOptionsRequest(body),
    onSuccess: (data) => queryClient.setQueryData(PAYMENT_OPTIONS_KEY, data),
  });
}

export function useShiftSettingsQuery(shiftId: string | null | undefined) {
  return useQuery({ queryKey: ["shift-settings", shiftId], queryFn: () => getShiftSettingsRequest(shiftId as string), enabled: !!shiftId, retry: false });
}

export function useUpdateShiftSettingsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateShiftSettingsRequest,
    onSuccess: (data) => queryClient.setQueryData(["shift-settings", data.shift_id], data),
  });
}
