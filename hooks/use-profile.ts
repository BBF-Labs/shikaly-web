"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import { getProfileRequest } from "@/services/identity.service";

/** The signed-in person's profile; idle until there's a session. */
export function useProfileQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.identity.profile(),
    queryFn: getProfileRequest,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
