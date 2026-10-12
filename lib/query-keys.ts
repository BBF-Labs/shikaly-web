/**
 * Central Query Keys Factory
 * Stable, typed hierarchical keys for TanStack Query caching and invalidation.
 */
export const queryKeys = {
  identity: {
    all: ["identity"] as const,
    authorities: () => [...queryKeys.identity.all, "authorities"] as const,
    profile: () => [...queryKeys.identity.all, "profile"] as const,
  },
  waitlist: {
    all: ["waitlist"] as const,
    stats: () => [...queryKeys.waitlist.all, "stats"] as const,
  },
} as const;
