"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import { claimDeviceRequest, lookupBusinessRequest } from "@/services/device.service";

/** Registers this browser as a till. */
export function useClaimDeviceMutation() {
  return useMutation({ mutationFn: claimDeviceRequest });
}

/** Finds a shop by business code for an unpaired till; idle until a code is submitted. */
export function useBusinessLookupQuery(code: string) {
  return useQuery({
    queryKey: queryKeys.devices.businessLookup(code),
    queryFn: () => lookupBusinessRequest(code),
    enabled: code !== "",
    staleTime: 10 * 60 * 1000,
  });
}
