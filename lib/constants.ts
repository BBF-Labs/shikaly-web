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
  /** Sign-up step 2: the 6-digit code that confirms the owner's email or phone. */
  SIGN_UP_VERIFY: "/signup/verify",
  /** Sign-up step 3: country, business code, category and the main branch. */
  SIGN_UP_STORE: "/signup/store",
  MFA: "/verify",
  /** Where a signed-in owner or manager works. */
  DASHBOARD: "/dashboard",
  /** The business picker, for someone who belongs to more than one business. */
  PORTAL: "/portal",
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

/** The owner's three sign-up steps, shown on each step's brand panel. */
export const ONBOARDING = {
  STEPS: ["Create your account", "Confirm your email or phone", "Set up your store"],
  DEFAULT_COUNTRY: "GH",
  DEFAULT_CURRENCY: "GHS",
  /** Seconds before "Send a new code" unlocks. */
  RESEND_COOLDOWN_SECONDS: 45,
  /** What a business sells. `regulated` ones track batches and expiry from day one. */
  CATEGORIES: [
    { value: "pharmacy", label: "Pharmacy", hint: "Batches, expiry, controlled drugs", regulated: true },
    { value: "supermarket", label: "Supermarket & mini-mart", hint: "Fast barcode checkout", regulated: false },
    { value: "fashion", label: "Fashion & boutique", hint: "Sizes, colours, own labels", regulated: false },
    { value: "electronics", label: "Phones & electronics", hint: "Serial numbers, warranties", regulated: false },
    { value: "hardware", label: "Hardware & building", hint: "Loose items, bulk units", regulated: false },
    { value: "beauty", label: "Beauty & cosmetics", hint: "Shades, expiry dates", regulated: false },
    { value: "food", label: "Food & drinks", hint: "Quick counter sales", regulated: true },
    { value: "general", label: "Something else", hint: "General retail", regulated: false },
  ],
} as const;
