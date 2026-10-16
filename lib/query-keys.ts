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
  inventory: {
    all: ["inventory"] as const,
    stock: (branchId?: string) => [...queryKeys.inventory.all, "stock", branchId ?? "all"] as const,
    lowStock: (branchId?: string) => [...queryKeys.inventory.all, "low-stock", branchId ?? "all"] as const,
    batches: (branchId?: string) => [...queryKeys.inventory.all, "batches", branchId ?? "all"] as const,
  },
  staff: {
    all: ["staff"] as const,
    list: (businessId?: string) => [...queryKeys.staff.all, "list", businessId ?? "all"] as const,
    activity: (staffId: string) => [...queryKeys.staff.all, "activity", staffId] as const,
  },
  reports: {
    all: ["reports"] as const,
    dailySales: (filters?: Record<string, unknown>) => [...queryKeys.reports.all, "daily-sales", filters] as const,
    stockValuation: (branchId?: string) => [...queryKeys.reports.all, "stock-valuation", branchId ?? "all"] as const,
    cashierPerformance: (filters?: Record<string, unknown>) => [...queryKeys.reports.all, "cashier-performance", filters] as const,
  },
  settings: {
    all: ["settings"] as const,
    business: (businessId?: string) => [...queryKeys.settings.all, "business", businessId ?? ""] as const,
  },
  payments: {
    all: ["payments"] as const,
    subaccount: (provider?: string) => [...queryKeys.payments.all, "subaccount", provider ?? "default"] as const,
    banks: (country?: string) => [...queryKeys.payments.all, "banks", country ?? "default"] as const,
    resolveBank: (accountNumber: string, bankCode: string) => [...queryKeys.payments.all, "resolve-bank", accountNumber, bankCode] as const,
    reconciliation: (date?: string) => [...queryKeys.payments.all, "reconciliation", date ?? "today"] as const,
  },
  waitlist: {
    all: ["waitlist"] as const,
    stats: () => [...queryKeys.waitlist.all, "stats"] as const,
  },
} as const;
