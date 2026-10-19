"use client";

import { useCallback, useMemo } from "react";

import { useCurrentMembership } from "@/hooks/use-tenancy";

export function useBusinessCapabilities() {
  const { membership, isLoading } = useCurrentMembership();
  const capabilities = useMemo(() => membership?.capabilities ?? [], [membership?.capabilities]);

  const has = useCallback((key: string) => capabilities.includes(key), [capabilities]);

  return {
    capabilities,
    category: membership?.category ?? null,
    has,
    isLoading,
  };
}
