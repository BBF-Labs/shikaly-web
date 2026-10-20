"use client";

import { useMutation } from "@tanstack/react-query";

import { claimDeviceRequest } from "@/services/device.service";

/** Registers this browser as a till. */
export function useClaimDeviceMutation() {
  return useMutation({ mutationFn: claimDeviceRequest });
}
