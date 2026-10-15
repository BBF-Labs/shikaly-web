"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  getBranchesRequest,
  getBusinessesRequest,
  saveStoreSetupRequest,
} from "@/services/tenancy.service";

/** The businesses the signed-in person belongs to. */
export function useBusinessesQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.tenancy.businesses(),
    queryFn: getBusinessesRequest,
    enabled,
  });
}

/** One business's branches; idle until a business is chosen. */
export function useBranchesQuery(businessId: string) {
  return useQuery({
    queryKey: queryKeys.tenancy.branches(businessId),
    queryFn: () => getBranchesRequest(businessId),
    enabled: !!businessId,
  });
}

/** Saves the sign-up's store setup step. */
export function useSaveStoreSetupMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveStoreSetupRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all }),
  });
}
