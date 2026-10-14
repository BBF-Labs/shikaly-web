export const AUTH_ENDPOINTS = {
  login: "/v1/auth/login",
  pinLogin: "/v1/auth/pin-login",
  logout: "/v1/auth/logout",
  register: "/v1/auth/register",
  passwordReset: "/v1/auth/password/reset",
  tokenRefresh: "/v1/auth/token/refresh",
  mfaChallenge: "/v1/auth/mfa/challenge",
  mfaPasskeyOptions: "/v1/auth/mfa/passkey-options",
  waitlist: "/v1/waitlist",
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
];

export const ALL_AUTH_ENDPOINTS: string[] = Object.values(AUTH_ENDPOINTS);

export const IDENTITY_ENDPOINTS = {
  me: "/v1/me",
  authorities: "/v1/auth/authorities",
  sessions: "/v1/auth/sessions",
} as const;
