/**
 * Central Query Keys Factory
 * Stable, typed hierarchical keys for TanStack Query caching and invalidation.
 */
export const queryKeys = {
  pinLogin: {
    all: ["pin-login"] as const,
    staff: (businessId: string, branchId: string, deviceId: string) =>
      [...queryKeys.pinLogin.all, "staff", businessId, branchId, deviceId] as const,
  },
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
    businessTypes: () => [...queryKeys.reference.all, "business-types"] as const,
    units: () => [...queryKeys.reference.all, "units"] as const,
    taxCodes: (country?: string) => [...queryKeys.reference.all, "tax-codes", country ?? "all"] as const,
    paymentProviders: (country?: string) =>
      [...queryKeys.reference.all, "payment-providers", country ?? "all"] as const,
    paymentModes: () => [...queryKeys.reference.all, "payment-modes"] as const,
  },
  tenancy: {
    all: ["tenancy"] as const,
    businesses: () => [...queryKeys.tenancy.all, "businesses"] as const,
    branches: (businessId: string) => [...queryKeys.tenancy.all, "branches", businessId] as const,
    checklist: (businessId?: string, branchId?: string) =>
      [...queryKeys.tenancy.all, "checklist", businessId ?? "all", branchId ?? "all"] as const,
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
    export: () => [...queryKeys.compliance.all, "export"] as const,
    taxes: (amountMinor: number, vatRegistered?: boolean) =>
      [...queryKeys.compliance.all, "taxes", amountMinor, vatRegistered ?? false] as const,
  },
  shifts: {
    all: ["shifts"] as const,
    current: (deviceId?: string | null) => [...queryKeys.shifts.all, "current", deviceId ?? "any"] as const,
    list: (filters?: Record<string, unknown>) => [...queryKeys.shifts.all, "list", filters ?? {}] as const,
  },
  devices: {
    all: ["devices"] as const,
  },
  sell: {
    all: ["sell"] as const,
    catalogue: () => [...queryKeys.sell.all, "catalogue"] as const,
    search: (term: string) => [...queryKeys.sell.all, "search", term] as const,
    heldCarts: () => [...queryKeys.sell.all, "held-carts"] as const,
    orders: (filters?: Record<string, unknown>) => [...queryKeys.sell.all, "orders", filters ?? {}] as const,
    order: (orderId: string) => [...queryKeys.sell.all, "order", orderId] as const,
    receipt: (receipt: string) => [...queryKeys.sell.all, "receipt", receipt] as const,
  },
  identifiers: {
    all: ["identifiers"] as const,
    templates: () => [...queryKeys.identifiers.all, "templates"] as const,
  },
  inventory: {
    all: ["inventory"] as const,
    stock: (branchId?: string) => [...queryKeys.inventory.all, "stock", branchId ?? "all"] as const,
    lowStock: (branchId?: string) => [...queryKeys.inventory.all, "low-stock", branchId ?? "all"] as const,
    batches: (branchId?: string) => [...queryKeys.inventory.all, "batches", branchId ?? "all"] as const,
    locations: (params?: Record<string, unknown>) => [...queryKeys.inventory.all, "locations", params ?? {}] as const,
    location: (id: string) => [...queryKeys.inventory.all, "location", id] as const,
    transfers: (params?: Record<string, unknown>) => [...queryKeys.inventory.all, "transfers", params ?? {}] as const,
    transfer: (id: string) => [...queryKeys.inventory.all, "transfer", id] as const,
    suppliers: () => [...queryKeys.inventory.all, "suppliers"] as const,
    supplierSearch: (search: string) => [...queryKeys.inventory.suppliers(), search] as const,
  },
  staff: {
    all: ["staff"] as const,
    list: (businessId?: string) => [...queryKeys.staff.all, "list", businessId ?? "all"] as const,
    member: (staffId: string) => [...queryKeys.staff.all, "member", staffId] as const,
    activity: (staffId: string) => [...queryKeys.staff.all, "activity", staffId] as const,
  },
  reports: {
    all: ["reports"] as const,
    dailySales: (filters?: Record<string, unknown>) => [...queryKeys.reports.all, "daily-sales", filters] as const,
    stockValuation: (branchId?: string) => [...queryKeys.reports.all, "stock-valuation", branchId ?? "all"] as const,
    cashierPerformance: (filters?: Record<string, unknown>) => [...queryKeys.reports.all, "cashier-performance", filters] as const,
    catalog: () => [...queryKeys.reports.all, "catalog"] as const,
    results: (reportId: string, params?: Record<string, unknown>) => [...queryKeys.reports.all, "results", reportId, params ?? {}] as const,
    exportJob: (jobId: string) => [...queryKeys.reports.all, "export-job", jobId] as const,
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
    payment: (id: string) => [...queryKeys.payments.all, "payment", id] as const,
  },
  waitlist: {
    all: ["waitlist"] as const,
    stats: () => [...queryKeys.waitlist.all, "stats"] as const,
  },
  products: {
    all: ["products"] as const,
    list: (params?: Record<string, unknown>) => [...queryKeys.products.all, "list", params ?? {}] as const,
    detail: (productId: string) => [...queryKeys.products.all, "detail", productId] as const,
  },
  categories: {
    all: ["categories"] as const,
    list: () => [...queryKeys.categories.all, "list"] as const,
  },
  documents: {
    all: ["documents"] as const,
    list: (params?: Record<string, unknown>) => [...queryKeys.documents.all, "list", params ?? {}] as const,
    detail: (documentId: string) => [...queryKeys.documents.all, "detail", documentId] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: (params?: Record<string, unknown>) => [...queryKeys.notifications.all, "list", params ?? {}] as const,
    unreadCount: () => [...queryKeys.notifications.all, "unread-count"] as const,
    preferences: () => [...queryKeys.notifications.all, "preferences"] as const,
    usage: () => [...queryKeys.notifications.all, "usage"] as const,
  },
  pay: {
    all: ["pay"] as const,
    link: (token: string) => [...queryKeys.pay.all, "link", token] as const,
    status: (token: string) => [...queryKeys.pay.all, "status", token] as const,
  },
  subscriptions: {
    all: ["subscriptions"] as const,
    plans: () => [...queryKeys.subscriptions.all, "plans"] as const,
    currentPlan: (businessId?: string) => [...queryKeys.subscriptions.all, "current-plan", businessId ?? "current"] as const,
    entitlement: (feature: string, businessId?: string) =>
      [...queryKeys.subscriptions.all, "entitlement", feature, businessId ?? "current"] as const,
    invoices: (status?: string) => [...queryKeys.subscriptions.all, "invoices", status ?? "all"] as const,
    addons: () => [...queryKeys.subscriptions.all, "addons"] as const,
  },
  approvals: {
    all: ["approvals"] as const,
    requests: (params?: Record<string, unknown>) => [...queryKeys.approvals.all, "requests", params ?? {}] as const,
    request: (id: string) => [...queryKeys.approvals.all, "request", id] as const,
    policies: () => [...queryKeys.approvals.all, "policies"] as const,
  },
  ledger: {
    all: ["ledger"] as const,
    summary: (params?: Record<string, unknown>) => [...queryKeys.ledger.all, "summary", params ?? {}] as const,
    accounts: (currency?: string) => [...queryKeys.ledger.all, "accounts", currency ?? "default"] as const,
    entries: (params?: Record<string, unknown>) => [...queryKeys.ledger.all, "entries", params ?? {}] as const,
    trialBalance: (params?: Record<string, unknown>) => [...queryKeys.ledger.all, "trial-balance", params ?? {}] as const,
  },
  admin: {
    all: ["admin"] as const,
    permissions: () => [...queryKeys.admin.all, "permissions"] as const,
    roles: () => [...queryKeys.admin.all, "roles"] as const,
    role: (id: string) => [...queryKeys.admin.all, "role", id] as const,
    tenants: (params?: Record<string, unknown>) => [...queryKeys.admin.all, "tenants", params ?? {}] as const,
    tenant: (id: string) => [...queryKeys.admin.all, "tenant", id] as const,
    tenantPlatformFee: (id: string) => [...queryKeys.admin.all, "tenant-platform-fee", id] as const,
    queuesHealth: () => [...queryKeys.admin.all, "queues-health"] as const,
    supportGrants: () => [...queryKeys.admin.all, "support-grants"] as const,
    plans: () => [...queryKeys.admin.all, "plans"] as const,
    plan: (id: string) => [...queryKeys.admin.all, "plan", id] as const,
  },
  sync: {
    all: ["sync"] as const,
    devices: (businessId?: string | null) =>
      [...queryKeys.sync.all, "devices", businessId ?? "current"] as const,
    device: (id: string) => [...queryKeys.sync.all, "device", id] as const,
    status: () => [...queryKeys.sync.all, "status"] as const,
    manifest: (deviceId?: string) => [...queryKeys.sync.all, "manifest", deviceId ?? "current"] as const,
    deltas: (checkpoint?: string) => [...queryKeys.sync.all, "deltas", checkpoint ?? "latest"] as const,
  },
  updates: {
    all: ["updates"] as const,
    check: (version: string, channel?: string) => [...queryKeys.updates.all, "check", version, channel ?? "default"] as const,
    latest: () => [...queryKeys.updates.all, "latest"] as const,
    versionPolicy: (appVersion: string, channel?: string) =>
      [...queryKeys.updates.all, "version-policy", appVersion, channel ?? "default"] as const,
    releases: (params?: Record<string, unknown>) => [...queryKeys.updates.all, "releases", params ?? {}] as const,
  },
  audit: {
    all: ["audit"] as const,
    logs: (params?: Record<string, unknown>) => [...queryKeys.audit.all, "logs", params ?? {}] as const,
    log: (id: string) => [...queryKeys.audit.all, "log", id] as const,
    categories: () => [...queryKeys.audit.all, "categories"] as const,
    verify: () => [...queryKeys.audit.all, "verify"] as const,
    export: (params?: Record<string, unknown>) => [...queryKeys.audit.all, "export", params ?? {}] as const,
  },
} as const;
