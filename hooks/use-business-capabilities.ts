"use client";

import { useCallback, useMemo } from "react";

import { useCurrentMembership } from "@/hooks/use-tenancy";
import { DRAWER_SHIFTS_CAPABILITY } from "@/lib";

export function useBusinessCapabilities() {
  const { membership, isLoading } = useCurrentMembership();
  const capabilities = useMemo(() => membership?.capabilities ?? [], [membership?.capabilities]);

  const has = useCallback((key: string) => capabilities.includes(key), [capabilities]);

  return {
    capabilities,
    category: membership?.category ?? null,
    has,
    isLoading,
    resolved: !isLoading && !!membership?.capabilities,
    hasDrawerShifts: has(DRAWER_SHIFTS_CAPABILITY),
  };
}
