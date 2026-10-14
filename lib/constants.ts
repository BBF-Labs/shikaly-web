/** Page sizes for list reads and tables. */
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  COMPACT_PAGE_SIZE: 6,
  MAX_PER_PAGE: 100,
  MAX_PER_PAGE_LARGE: 200,
} as const;

/** Type-ahead searches that hit the backend. */
export const SEARCH = {
  MIN_LENGTH: 3,
} as const;

/** Routes the app itself sends people to. */
export const ROUTES = {
  /** Where the root page and home link land. */
  LANDING: "/",
  SIGN_IN: "/login",
  SIGN_UP: "/signup",
  MFA: "/verify",
  CASHIER_PIN_SIGN_IN: "/login/pin",
  FORGOT_PASSWORD: "/forgot-password",
  CONTACT: "/#contact",
  WAITLIST: "#waitlist",
  FEATURES: "#features",
  ROADMAP: "#roadmap",
  FAQ: "#faq",
} as const;

/** Error-envelope `code`s the UI reacts to by name (`getErrorCode`), rather than by status alone. */
export const API_ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
  RATE_LIMITED: "RATE_LIMITED",
} as const;

/** Public contact & support info. */
export const PUBLIC_INFO = {
  SUPPORT_EMAIL: "hello@shikaly.com",
  SITE_NAME: "Shikaly",
  SUITE_NAME: "BetaForge Business Suite",
  COMPANY_NAME: "BetaForge Labs",
  LAUNCH_TARGET: "Q1 2027",
} as const;
