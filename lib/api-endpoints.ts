export const AUTH_ENDPOINTS = {
  login: "/v1/auth/login",
  pinLogin: "/v1/auth/pin-login",
  logout: "/v1/auth/logout",
  register: "/v1/auth/register",
  /** Planned, not on the backend yet: sends the sign-up confirmation code by email or SMS. */
  verifySend: "/v1/auth/verify/send",
  /** Planned, not on the backend yet: checks the sign-up confirmation code. */
  verifyConfirm: "/v1/auth/verify",
  /** Planned, not on the backend yet: a browser redirect to Google's consent screen, not an XHR. */
  googleRedirect: "/v1/auth/oauth/google/redirect",
  passwordReset: "/v1/auth/password/reset",
  tokenRefresh: "/v1/auth/token/refresh",
  mfaChallenge: "/v1/auth/mfa/challenge",
  mfaPasskeyOptions: "/v1/auth/mfa/passkey-options",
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
} as const;

/** Cashier shifts (MOD-POS). */
export const SHIFT_ENDPOINTS = {
  start: "/v1/shifts/start",
  current: "/v1/shifts/current",
  cashUp: "/v1/shifts/cash-up",
  end: "/v1/shifts/end",
} as const;

/** Till pairing (MOD-SYN, `syn_devices`). */
export const DEVICE_ENDPOINTS = {
  claim: "/v1/sync/devices/claim",
  businessLookup: "/v1/businesses/lookup",
} as const;

/** Catalogue endpoints for POS and barcodes. */
export const CATALOGUE_ENDPOINTS = {
  products: "/v1/products",
  productByBarcode: (code: string) => `/v1/products/barcode/${encodeURIComponent(code)}`,
} as const;

/** Barcode label printing endpoints. */
export const BARCODE_LABEL_ENDPOINTS = {
  labelProducts: "/v1/catalogue/label-products",
  product: (productId: string) => `/v1/products/${productId}`,
  byBarcode: (code: string) => `/v1/products/barcode/${encodeURIComponent(code)}`,
} as const;

/** POS sell endpoints (held carts, checkout, returns). */
export const POS_SELL_ENDPOINTS = {
  holdCart: "/v1/pos/cart/hold",
  heldCarts: "/v1/pos/cart/held",
  resumeCart: "/v1/pos/cart/resume",
  checkout: "/v1/pos/checkout",
  returns: "/v1/pos/returns",
  currentShift: "/v1/shifts/current",
} as const;

/** Maker-checker manager approvals. */
export const APPROVAL_ENDPOINTS = {
  requests: "/v1/approvals/requests",
} as const;

/** Receipts endpoints. */
export const RECEIPT_ENDPOINTS = {
  receipt: (receipt: string) => `/v1/documents/receipts/${encodeURIComponent(receipt)}`,
  send: (receipt: string) => `/v1/documents/receipts/${encodeURIComponent(receipt)}/send`,
} as const;

/** Compliance & Payouts verification endpoints. */
export const COMPLIANCE_ENDPOINTS = {
  status: "/v1/compliance/status",
  documents: "/v1/compliance/documents",
  review: "/v1/compliance/review",
  profile: "/v1/compliance/profile",
  settlementAccount: "/v1/compliance/settlement-account",
} as const;

export const UNAUTHENTICATED_ENDPOINTS: string[] = [
  AUTH_ENDPOINTS.login,
  AUTH_ENDPOINTS.pinLogin,
  AUTH_ENDPOINTS.register,
  AUTH_ENDPOINTS.passwordReset,
  AUTH_ENDPOINTS.tokenRefresh,
  AUTH_ENDPOINTS.mfaChallenge,
  AUTH_ENDPOINTS.mfaPasskeyOptions,
  AUTH_ENDPOINTS.passkeyOptions,
  AUTH_ENDPOINTS.passkeyLogin,
  AUTH_ENDPOINTS.waitlist,
  DEVICE_ENDPOINTS.businessLookup,
  REFERENCE_ENDPOINTS.countries,
  REFERENCE_ENDPOINTS.currencies,
  REFERENCE_ENDPOINTS.regions,
  REFERENCE_ENDPOINTS.geoDetect,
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
} as const;
