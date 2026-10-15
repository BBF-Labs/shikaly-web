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
  reference: {
    all: ["reference"] as const,
    countries: () => [...queryKeys.reference.all, "countries"] as const,
    currencies: () => [...queryKeys.reference.all, "currencies"] as const,
    regions: (country: string) => [...queryKeys.reference.all, "regions", country] as const,
    geo: () => [...queryKeys.reference.all, "geo"] as const,
  },
  tenancy: {
    all: ["tenancy"] as const,
    businesses: () => [...queryKeys.tenancy.all, "businesses"] as const,
    branches: (businessId: string) => [...queryKeys.tenancy.all, "branches", businessId] as const,
  },
  waitlist: {
    all: ["waitlist"] as const,
    stats: () => [...queryKeys.waitlist.all, "stats"] as const,
  },
} as const;
