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
  waitlist: "/v1/waitlist",
} as const;

export const REFERENCE_ENDPOINTS = {
  countries: "/v1/reference/countries",
  currencies: "/v1/reference/currencies",
  regions: "/v1/reference/regions",
  geoDetect: "/v1/reference/geo/detect",
} as const;

export const UNAUTHENTICATED_ENDPOINTS: string[] = [
  AUTH_ENDPOINTS.login,
  AUTH_ENDPOINTS.pinLogin,
  AUTH_ENDPOINTS.register,
  AUTH_ENDPOINTS.passwordReset,
  AUTH_ENDPOINTS.tokenRefresh,
  AUTH_ENDPOINTS.mfaChallenge,
  AUTH_ENDPOINTS.mfaPasskeyOptions,
  AUTH_ENDPOINTS.waitlist,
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
} as const;

export const TENANCY_ENDPOINTS = {
  businesses: "/v1/businesses",
  business: (businessId: string) => `/v1/businesses/${businessId}`,
  branches: (businessId: string) => `/v1/businesses/${businessId}/branches`,
} as const;
