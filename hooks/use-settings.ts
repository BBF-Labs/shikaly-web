"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  getBusinessSettingsRequest,
  setCashDrawerRequest,
  updateBusinessSettingsRequest,
} from "@/services/settings.service";

/** Reads operational and receipt configuration for a business. */
export function useBusinessSettingsQuery(businessId?: string) {
  return useQuery({
    queryKey: queryKeys.settings.business(businessId),
    queryFn: () => getBusinessSettingsRequest(businessId!),
    enabled: Boolean(businessId),
  });
}

/** Mutates operational and receipt configuration for a business. */
export function useUpdateBusinessSettingsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBusinessSettingsRequest,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.business(variables.businessId),
      });
    },
  });
}

export function useSetCashDrawerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setCashDrawerRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.businesses() });
    },
  });
}
