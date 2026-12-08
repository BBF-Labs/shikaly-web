export const AUTH_ENDPOINTS = {
  login: "/v1/auth/login",
  logout: "/v1/auth/logout",
  register: "/v1/auth/register",
  /** Public live check that an email or phone number is free. */
  availability: "/v1/auth/availability",
  /** The same check for a signed-in person, ignoring their own current value. */
  myAvailability: "/v1/me/availability",
  /** Planned, not on the backend yet: sends the sign-up confirmation code by email or SMS. */
  verifySend: "/v1/auth/mfa/resend",
  /** Planned, not on the backend yet: checks the sign-up confirmation code. */
  verifyConfirm: "/v1/auth/verify",
  /** A browser redirect to Google's consent screen, not an XHR. */
  googleRedirect: "/v1/auth/oauth/google/redirect",
  /** Swaps the one-time code from Google's callback for the signed-in session. */
  googleExchange: "/v1/auth/oauth/google/exchange",
  passwordForgot: "/v1/auth/password/forgot",
  passwordResend: "/v1/auth/password/resend",
  passwordReset: "/v1/auth/password/reset",
  tokenRefresh: "/v1/auth/token/refresh",
  mfaChallenge: "/v1/auth/mfa/challenge",
  mfaPasskeyOptions: "/v1/auth/passkey/options",
  passkeyOptions: "/v1/auth/passkey/options",
  passkeyLogin: "/v1/auth/passkey/login",
  /** Re-confirms who's at the keyboard before a sensitive change. */
  stepUp: "/v1/auth/step-up",
  waitlist: "/v1/waitlist",
} as const;

export const REFERENCE_ENDPOINTS = {
  countries: "/v1/reference/countries",
  currencies: "/v1/reference/currencies",
  regions: "/v1/reference/regions",
  geoDetect: "/v1/reference/geo/detect",
  businessTypes: "/v1/reference/business-types",
  units: "/v1/reference/units",
  taxCodes: "/v1/reference/tax-codes",
  paymentProviders: "/v1/reference/payment-providers",
  paymentModes: "/v1/reference/payment-modes",
} as const;

/** Cashier shifts (MOD-POS). */
export const SHIFT_ENDPOINTS = {
  list: "/v1/shifts",
  start: "/v1/shifts/start",
  current: "/v1/shifts/current",
  cashUp: "/v1/shifts/cash-up",
  end: "/v1/shifts/end",
  cashMovements: (shiftId: string) => `/v1/pos/shifts/${shiftId}/cash-movements`,
} as const;

/** Till pairing (MOD-SYN, `syn_devices`). */
export const TILL_ENDPOINTS = {
  base: "/v1/till/",
  claimPreview: "/v1/till/claim/preview",
  claim: "/v1/till/claim",
  bootstrap: "/v1/till/bootstrap",
  bootstrapChanges: "/v1/till/bootstrap/changes",
  pinLogin: "/v1/till/pin-login",
} as const;

/** Catalogue endpoints for POS and barcodes. */
export const CATALOGUE_ENDPOINTS = {
  products: "/v1/products",
  productByBarcode: (code: string) =>
    `/v1/products/barcode/${encodeURIComponent(code)}`,
} as const;

/** Barcode label printing endpoints. */
export const BARCODE_LABEL_ENDPOINTS = {
  labelProducts: "/v1/products",
  byBarcode: (code: string) =>
    `/v1/products/barcode/${encodeURIComponent(code)}`,
} as const;

/** POS sell endpoints (held carts, checkout, returns). */
export const POS_SELL_ENDPOINTS = {
  cart: "/v1/pos/cart",
  holdCart: "/v1/pos/cart/hold",
  heldCarts: "/v1/pos/cart/held",
  resumeCart: "/v1/pos/cart/resume",
  checkout: "/v1/pos/checkout",
  orders: "/v1/pos/orders",
  order: (orderId: string) => `/v1/pos/orders/${encodeURIComponent(orderId)}`,
  cancelPayment: (orderId: string) =>
    `/v1/pos/orders/${encodeURIComponent(orderId)}/payment/cancel`,
  manualClaims: (orderId: string) =>
    `/v1/pos/orders/${encodeURIComponent(orderId)}/manual-claims`,
  paymentLink: (orderId: string) =>
    `/v1/pos/orders/${encodeURIComponent(orderId)}/payment-link`,
  returns: "/v1/pos/returns",
  currentShift: "/v1/shifts/current",
} as const;

/** Maker-checker manager approvals. */
export const APPROVAL_ENDPOINTS = {
  requests: "/v1/approvals/requests",
  request: (id: string) => `/v1/approvals/requests/${id}`,
  decide: (id: string) => `/v1/approvals/requests/${id}/decide`,
  policies: "/v1/approvals/policies",
} as const;

/** Receipts endpoints. */
export const RECEIPT_ENDPOINTS = {
  receipt: (receipt: string) =>
    `/v1/documents/receipts/${encodeURIComponent(receipt)}`,
  pdf: (receipt: string) =>
    `/v1/documents/receipts/${encodeURIComponent(receipt)}/pdf`,
  send: (receipt: string) =>
    `/v1/documents/receipts/${encodeURIComponent(receipt)}/send`,
  channels: "/v1/documents/channels",
} as const;

/** Compliance & Payouts verification endpoints. */
export const COMPLIANCE_ENDPOINTS = {
  status: "/v1/compliance/status",
  documents: "/v1/compliance/documents",
  review: "/v1/compliance/review",
  submit: "/v1/compliance/submit",
  profile: "/v1/compliance/profile",
  settlementAccount: "/v1/compliance/settlement-account",
  export: "/v1/compliance/export",
  taxes: "/v1/compliance/taxes",
} as const;

/** Payments and bank resolution endpoints. */
export const PAYMENTS_ENDPOINTS = {
  subaccount: "/v1/payments/subaccount",
  banks: "/v1/payments/banks",
  resolveBank: "/v1/payments/banks/resolve",
  charge: "/v1/payments/charge",
  refunds: "/v1/payments/refunds",
  dailyReconciliation: "/v1/payments/reconciliation/daily",
  payment: (id: string) => `/v1/payments/${encodeURIComponent(id)}`,
} as const;

/** Inventory, stock levels, batches, and adjustments endpoints. */
/** Identifier generator: SKUs, barcodes, batch, invoice and reference numbers from per-business templates. */
export const IDENTIFIER_ENDPOINTS = {
  generate: "/v1/identifiers/generate",
  templates: "/v1/identifiers/templates",
  previewTemplate: "/v1/identifiers/templates/preview",
} as const;

export const INVENTORY_ENDPOINTS = {
  stock: "/v1/inventory/stock",
  lowStock: "/v1/inventory/low-stock",
  batches: "/v1/inventory/batches",
  receiveBatch: "/v1/inventory/batches",
  adjustments: "/v1/inventory/adjustments",
  transfers: "/v1/inventory/transfers",
  locations: "/v1/inventory/locations",
  createLocation: "/v1/inventory/locations",
  archiveLocation: (id: string) =>
    `/v1/inventory/locations/${encodeURIComponent(id)}/archive`,
  transferOrders: "/v1/inventory/transfers/orders",
  suppliers: "/v1/inventory/suppliers",
  supplier: (id: string) => `/v1/inventory/suppliers/${encodeURIComponent(id)}`,
  mergeSuppliers: (id: string) => `/v1/inventory/suppliers/${encodeURIComponent(id)}/merge`,
  transfer: (id: string) => `/v1/inventory/transfers/${encodeURIComponent(id)}`,
  dispatchTransfer: (id: string) =>
    `/v1/inventory/transfers/${encodeURIComponent(id)}/dispatch`,
  receiveTransfer: (id: string) =>
    `/v1/inventory/transfers/${encodeURIComponent(id)}/receive`,
  cancelTransfer: (id: string) =>
    `/v1/inventory/transfers/${encodeURIComponent(id)}/cancel`,
  transferDocument: (id: string) =>
    `/v1/inventory/transfers/${encodeURIComponent(id)}/document`,
} as const;

/** Stock locations and transfers alias endpoints. */
export const STOCK_ENDPOINTS = {
  locations: "/v1/stock/locations",
  createLocation: "/v1/stock/locations",
  archiveLocation: (id: string) =>
    `/v1/stock/locations/${encodeURIComponent(id)}/archive`,
  transfers: "/v1/stock/transfers",
  transfer: (id: string) => `/v1/stock/transfers/${encodeURIComponent(id)}`,
  createTransfer: "/v1/stock/transfers",
  dispatchTransfer: (id: string) =>
    `/v1/stock/transfers/${encodeURIComponent(id)}/dispatch`,
  receiveTransfer: (id: string) =>
    `/v1/stock/transfers/${encodeURIComponent(id)}/receive`,
  cancelTransfer: (id: string) =>
    `/v1/stock/transfers/${encodeURIComponent(id)}/cancel`,
} as const;

/** Staff management, PIN switch, and activity endpoints. */
export const STAFF_ENDPOINTS = {
  staff: "/v1/staff",
  member: (staffId: string) => `/v1/staff/${staffId}`,
  pin: (staffId: string) => `/v1/staff/${staffId}/pin`,
  activity: (staffId: string) => `/v1/staff/${staffId}/activity`,
  acceptInvitation: "/v1/staff/accept-invitation",
} as const;

/** Reports & Analytics endpoints. */
export const REPORTS_ENDPOINTS = {
  reports: "/v1/reports",
  dailySales: "/v1/reports/daily-sales",
  stockValuation: "/v1/reports/stock-valuation",
  cashierPerformance: "/v1/reports/cashier-performance",
  exportCsv: "/v1/reports/export/csv",
  exportJobs: "/v1/reports/export/jobs",
  exportJob: (jobId: string) =>
    `/v1/reports/export/jobs/${encodeURIComponent(jobId)}`,
  exportJobDownload: (jobId: string) =>
    `/v1/reports/export/jobs/${encodeURIComponent(jobId)}/download`,
  rebuild: "/v1/reports/rebuild",
  results: (reportId: string) =>
    `/v1/reports/${encodeURIComponent(reportId)}/results`,
} as const;

/** Business operational settings endpoints. */
export const SETTINGS_ENDPOINTS = {
  settings: (businessId: string) => `/v1/businesses/${businessId}/settings`,
  drawer: (businessId: string) => `/v1/businesses/${businessId}/drawer`,
} as const;

export const PAY_ENDPOINTS = {
  base: "/v1/pay/",
  track: "/v1/pay/track",
  trackOrder: (order: string) => `/v1/pay/track/${encodeURIComponent(order)}`,
  link: (token: string) => `/v1/pay/links/${encodeURIComponent(token)}`,
  checkout: (token: string) =>
    `/v1/pay/links/${encodeURIComponent(token)}/checkout`,
  status: (token: string) =>
    `/v1/pay/links/${encodeURIComponent(token)}/status`,
  manualClaim: (token: string) =>
    `/v1/pay/links/${encodeURIComponent(token)}/manual-claim`,
  split: (token: string) =>
    `/v1/pay/links/${encodeURIComponent(token)}/split`,
  reset: (token: string) =>
    `/v1/pay/links/${encodeURIComponent(token)}/reset`,
} as const;

export const PUBLIC_DOCUMENT_ENDPOINTS = {
  base: "/v1/public/documents/",
  show: (id: string) => `/v1/public/documents/${encodeURIComponent(id)}`,
} as const;

export const DISPLAY_ENDPOINTS = {
  base: "/v1/display/",
  pair: "/v1/display/pair",
  standby: "/v1/display/standby",
  feedback: "/v1/display/feedback",
  feedbackReport: "/v1/pos/feedback",
  feedbackSettings: "/v1/pos/feedback/settings",
  screens: "/v1/pos/display/screens",
  decision: (session: string) => `/v1/pos/display/${encodeURIComponent(session)}/decision`,
  remember: (session: string) => `/v1/pos/display/${encodeURIComponent(session)}/remember`,
  attach: (session: string) => `/v1/pos/display/${encodeURIComponent(session)}/attach`,
  connect: (session: string) => `/v1/pos/display/${encodeURIComponent(session)}/connect`,
  forget: (screen: string) => `/v1/pos/display/screens/${encodeURIComponent(screen)}`,
  state: "/v1/display/state",
  checkout: "/v1/display/checkout",
  start: "/v1/pos/display/pairing",
  status: (session: string) => `/v1/pos/display/${encodeURIComponent(session)}/status`,
  push: (session: string) => `/v1/pos/display/${encodeURIComponent(session)}/state`,
  end: (session: string) => `/v1/pos/display/${encodeURIComponent(session)}`,
} as const;

export const CART_SESSION_ENDPOINTS = {
  base: "/v1/pos/cart-sessions",
  one: (session: string) => `/v1/pos/cart-sessions/${encodeURIComponent(session)}`,
  ops: (session: string) => `/v1/pos/cart-sessions/${encodeURIComponent(session)}/ops`,
  claim: (session: string) => `/v1/pos/cart-sessions/${encodeURIComponent(session)}/claim`,
  release: (session: string) => `/v1/pos/cart-sessions/${encodeURIComponent(session)}/release`,
  approve: (session: string) => `/v1/pos/cart-sessions/${encodeURIComponent(session)}/approve`,
  startPayment: (session: string) => `/v1/pos/cart-sessions/${encodeURIComponent(session)}/payment/start`,
  takeBack: (session: string) => `/v1/pos/cart-sessions/${encodeURIComponent(session)}/payment/take-back`,
  complete: (session: string) => `/v1/pos/cart-sessions/${encodeURIComponent(session)}/complete`,
  cancel: (session: string) => `/v1/pos/cart-sessions/${encodeURIComponent(session)}/cancel`,
} as const;

/** Per-shift choices a cashier makes, such as letting customers pay on their own screen. */
export const SHIFT_SETTINGS_ENDPOINTS = {
  one: (shift: string) => `/v1/pos/shift-settings/${encodeURIComponent(shift)}`,
} as const;

export const PAYMENT_OPTIONS_ENDPOINTS = {
  options: "/v1/pos/payment-options",
} as const;

export const SHOP_ENDPOINTS = {
  base: "/v1/shop/",
  shop: (code: string) => `/v1/shop/${encodeURIComponent(code)}`,
  products: (code: string) => `/v1/shop/${encodeURIComponent(code)}/products`,
  cartSessions: (code: string) => `/v1/shop/${encodeURIComponent(code)}/cart-sessions`,
} as const;

/** The customer's side of a shared cart. The cart token, not a sign-in, is the credential. */
export const CUSTOMER_CART_ENDPOINTS = {
  base: "/v1/cart-sessions/",
  one: (session: string) => `/v1/cart-sessions/${encodeURIComponent(session)}`,
  ops: (session: string) => `/v1/cart-sessions/${encodeURIComponent(session)}/ops`,
  submit: (session: string) => `/v1/cart-sessions/${encodeURIComponent(session)}/submit`,
  pay: (session: string) => `/v1/cart-sessions/${encodeURIComponent(session)}/pay`,
  cancel: (session: string) => `/v1/cart-sessions/${encodeURIComponent(session)}/cancel`,
} as const;

// Laravel's health route, at the API's origin rather than under `/api`.
export const API_HEALTH_PATH = "/up";

export function apiHealthUrl(apiBaseUrl: string): string {
  return `${apiBaseUrl.replace(/\/+$/, "").replace(/\/api$/, "")}${API_HEALTH_PATH}`;
}

export const UNAUTHENTICATED_ENDPOINTS: string[] = [
  SHOP_ENDPOINTS.base,
  CUSTOMER_CART_ENDPOINTS.base,
  DISPLAY_ENDPOINTS.base,
  PAY_ENDPOINTS.base,
  PUBLIC_DOCUMENT_ENDPOINTS.base,
  AUTH_ENDPOINTS.login,
  TILL_ENDPOINTS.base,
  AUTH_ENDPOINTS.googleExchange,
  AUTH_ENDPOINTS.register,
  AUTH_ENDPOINTS.availability,
  AUTH_ENDPOINTS.passwordReset,
  AUTH_ENDPOINTS.tokenRefresh,
  AUTH_ENDPOINTS.mfaChallenge,
  AUTH_ENDPOINTS.verifySend,
  AUTH_ENDPOINTS.mfaPasskeyOptions,
  AUTH_ENDPOINTS.passkeyOptions,
  AUTH_ENDPOINTS.passkeyLogin,
  AUTH_ENDPOINTS.waitlist,
  REFERENCE_ENDPOINTS.countries,
  REFERENCE_ENDPOINTS.currencies,
  REFERENCE_ENDPOINTS.regions,
  REFERENCE_ENDPOINTS.geoDetect,
  REFERENCE_ENDPOINTS.businessTypes,
  REFERENCE_ENDPOINTS.units,
  REFERENCE_ENDPOINTS.taxCodes,
  REFERENCE_ENDPOINTS.paymentProviders,
  REFERENCE_ENDPOINTS.paymentModes,
];

export const ALL_AUTH_ENDPOINTS: string[] = Object.values(AUTH_ENDPOINTS);

export const IDENTITY_ENDPOINTS = {
  me: "/v1/me",
  authorities: "/v1/auth/authorities",
  sessions: "/v1/auth/sessions",
  revokeOtherSessions: "/v1/auth/sessions/revoke-others",
  session: (id: string) => `/v1/auth/sessions/${id}`,
  password: "/v1/me/password",
  passkeys: "/v1/me/passkeys",
  passkeyOptions: "/v1/me/passkeys/options",
  passkey: (id: string) => `/v1/me/passkeys/${id}`,
  twoFactorEnable: "/v1/me/two-factor/enable",
  twoFactorConfirm: "/v1/me/two-factor/confirm",
  twoFactorDisable: "/v1/me/two-factor",
  twoFactorRecoveryCodes: "/v1/me/two-factor/recovery-codes",
} as const;

export const TENANCY_ENDPOINTS = {
  businesses: "/v1/businesses",
  business: (businessId: string) => `/v1/businesses/${businessId}`,
  branches: (businessId: string) => `/v1/businesses/${businessId}/branches`,
  branch: (businessId: string, branchId: string) => `/v1/businesses/${businessId}/branches/${branchId}`,
  checklist: (businessId: string) => `/v1/businesses/${businessId}/checklist`,
  checklistToggle: (businessId: string) =>
    `/v1/businesses/${businessId}/checklist/toggle`,
} as const;

export const PRODUCT_ENDPOINTS = {
  products: "/v1/products",
  product: (productId: string) => `/v1/products/${productId}`,
  importCsv: "/v1/products/import/csv",
  exportCsv: "/v1/products/export/csv",
  optionsPreview: (productId: string) => `/v1/products/${productId}/options/preview`,
  options: (productId: string) => `/v1/products/${productId}/options`,
  variants: (productId: string) => `/v1/products/${productId}/variants`,
  variant: (productId: string, variantId: string) => `/v1/products/${productId}/variants/${variantId}`,
  media: (productId: string) => `/v1/products/${productId}/media`,
  mediaReorder: (productId: string) => `/v1/products/${productId}/media/reorder`,
  mediaItem: (productId: string, mediaId: string) => `/v1/products/${productId}/media/${mediaId}`,
} as const;

export const CATEGORY_ENDPOINTS = {
  categories: "/v1/categories",
} as const;

export const DOCUMENTS_ENDPOINTS = {
  documents: "/v1/documents",
  generate: "/v1/documents/generate",
  document: (documentId: string) =>
    `/v1/documents/${encodeURIComponent(documentId)}`,
  pdf: (documentId: string) =>
    `/v1/documents/${encodeURIComponent(documentId)}/pdf`,
  send: (documentId: string) =>
    `/v1/documents/${encodeURIComponent(documentId)}/send`,
} as const;

export const NOTIFICATION_ENDPOINTS = {
  notifications: "/v1/notifications",
  unreadCount: "/v1/notifications/unread-count",
  readAll: "/v1/notifications/read-all",
  read: (notificationId: string) => `/v1/notifications/${notificationId}/read`,
  preferences: "/v1/notifications/preferences",
  pushKey: "/v1/notifications/push/key",
  pushSubscriptions: "/v1/notifications/push/subscriptions",
  usage: "/v1/notifications/usage",
  broadcastAuth: "/v1/broadcasting/auth",
} as const;

export const SUBSCRIPTION_ENDPOINTS = {
  plans: "/v1/subscriptions/plans",
  pricing: "/v1/subscriptions/pricing",
  currentPlan: "/v1/subscriptions/plan",
  checkEntitlement: "/v1/subscriptions/entitlements/check",
  changePlan: "/v1/subscriptions/change-plan",
  addons: "/v1/subscriptions/addons",
  cancelDowngrade: "/v1/subscriptions/cancel-downgrade",
  invoices: "/v1/subscriptions/invoices",
  cancel: "/v1/subscriptions/cancel",
  resume: "/v1/subscriptions/resume",
  payInvoice: (invoiceId: string) =>
    `/v1/subscriptions/invoices/${invoiceId}/pay`,
  invoiceDocument: (invoiceId: string) =>
    `/v1/subscriptions/invoices/${invoiceId}/document`,
} as const;

export const LEDGER_ENDPOINTS = {
  summary: "/v1/ledger/summary",
  accounts: "/v1/ledger/accounts",
  entries: "/v1/ledger/entries",
  journals: "/v1/ledger/journals",
  trialBalance: "/v1/ledger/trial-balance",
  closePeriod: "/v1/ledger/periods/close",
} as const;

export const ADMIN_ENDPOINTS = {
  permissions: "/v1/admin/permissions",
  roles: "/v1/admin/roles",
  role: (roleId: string) => `/v1/admin/roles/${roleId}`,
  rolePermissions: (roleId: string) => `/v1/admin/roles/${roleId}/permissions`,
  tenants: "/v1/admin/tenants",
  tenant: (tenantId: string) => `/v1/admin/tenants/${tenantId}`,
  suspendTenant: (tenantId: string) => `/v1/admin/tenants/${tenantId}/suspend`,
  reactivateTenant: (tenantId: string) =>
    `/v1/admin/tenants/${tenantId}/reactivate`,
  tenantPlatformFee: (tenantId: string) =>
    `/v1/admin/tenants/${tenantId}/platform-fee`,
  queuesHealth: "/v1/admin/queues/health",
  supportGrants: "/v1/admin/support-grants",
  revokeSupportGrant: (grantId: string) =>
    `/v1/admin/support-grants/${grantId}/revoke`,
  plans: "/v1/admin/subscriptions/plans",
  plan: (planId: string) => `/v1/admin/subscriptions/plans/${planId}`,
  planPrices: (planId: string) =>
    `/v1/admin/subscriptions/plans/${planId}/prices`,
  planPrice: (planId: string, priceId: string) =>
    `/v1/admin/subscriptions/plans/${planId}/prices/${priceId}`,
} as const;

export const SYNC_ENDPOINTS = {
  devices: "/v1/sync/devices",
  device: (deviceId: string) => `/v1/sync/devices/${deviceId}`,
  pairingCodes: "/v1/sync/devices/pairing-codes",
  push: "/v1/sync/push",
  operations: "/v1/sync/operations",
  pull: "/v1/sync/pull",
  manifest: "/v1/sync/manifest",
  deltas: "/v1/sync/deltas",
  status: "/v1/sync/status",
} as const;

export const AUDIT_ENDPOINTS = {
  logs: "/v1/audit/logs",
  categories: "/v1/audit/categories",
  log: (log: string) => `/v1/audit/logs/${encodeURIComponent(log)}`,
  verify: "/v1/audit/verify",
  export: "/v1/audit/export",
} as const;

export const UPDATE_ENDPOINTS = {
  check: "/v1/updates/check",
  latestRelease: "/v1/updates/releases/latest",
  versionPolicy: "/v1/client/version-policy",
  releases: "/v1/updates/releases",
  withdrawRelease: (releaseId: string) =>
    `/v1/updates/releases/${releaseId}/withdraw`,
} as const;

export const CONTACT_ENDPOINTS = {
  request: "/v1/contact-requests",
} as const;
