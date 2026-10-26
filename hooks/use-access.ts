"use client";

import { useAuthoritiesQuery, useProfileQuery } from "@/hooks/use-profile";
import { useScopeStore } from "@/lib";

/** The signed-in person's authorities for the business in view, from the same source everywhere. */
export function useAccess() {
  const businessId = useScopeStore((state) => state.businessId);
  const authorities = useAuthoritiesQuery(businessId || undefined, !!businessId);
  const profile = useProfileQuery();
  const list = authorities.data ?? profile.data?.authorities;
  return { authorities: list, loading: !list && (authorities.isPending || profile.isPending) };
}
