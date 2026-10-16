/**
 * Central Query Keys Factory
 * Stable, typed hierarchical keys for TanStack Query caching and invalidation.
 */
export const queryKeys = {
  identity: {
    all: ["identity"] as const,
    authorities: (businessId?: string | null) =>
      [...queryKeys.identity.all, "authorities", businessId ?? "all"] as const,
    profile: () => [...queryKeys.identity.all, "profile"] as const,
    passkeys: () => [...queryKeys.identity.all, "passkeys"] as const,
    sessions: () => [...queryKeys.identity.all, "sessions"] as const,
    recoveryCodes: () => [...queryKeys.identity.all, "recovery-codes"] as const,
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
  barcodeLabels: {
    all: ["barcode-labels"] as const,
    products: () => [...queryKeys.barcodeLabels.all, "products"] as const,
    lookup: (code: string) => [...queryKeys.barcodeLabels.all, "lookup", code] as const,
  },
  compliance: {
    all: ["compliance"] as const,
    status: (businessId: string) => [...queryKeys.compliance.all, "status", businessId] as const,
    documents: (businessId: string) => [...queryKeys.compliance.all, "documents", businessId] as const,
  },
  shifts: {
    all: ["shifts"] as const,
    current: () => [...queryKeys.shifts.all, "current"] as const,
  },
  devices: {
    all: ["devices"] as const,
    businessLookup: (code: string) => [...queryKeys.devices.all, "business-lookup", code] as const,
  },
  sell: {
    all: ["sell"] as const,
    catalogue: () => [...queryKeys.sell.all, "catalogue"] as const,
    search: (term: string) => [...queryKeys.sell.all, "search", term] as const,
    currentShift: () => [...queryKeys.sell.all, "current-shift"] as const,
    heldCarts: () => [...queryKeys.sell.all, "held-carts"] as const,
    receipt: (receipt: string) => [...queryKeys.sell.all, "receipt", receipt] as const,
  },
  waitlist: {
    all: ["waitlist"] as const,
    stats: () => [...queryKeys.waitlist.all, "stats"] as const,
  },
} as const;
