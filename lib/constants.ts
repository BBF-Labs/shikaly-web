import type { TMembershipRole } from "@/interface";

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
  /** Barcode generation and label printing (§21.7). */
  LABELS: "/dashboard/labels",
  /** Card & MoMo payouts: verification status, what's live and the settlement account. */
  PAYOUTS: "/dashboard/payouts",
  /** The payouts verification wizard (Journey 4). */
  PAYOUTS_VERIFY: "/dashboard/payouts/verify",
  /** Business compliance & KYC verification (§21.8, Journey 4). */
  COMPLIANCE: "/dashboard/compliance",
  /** Compliance verification wizard. */
  COMPLIANCE_VERIFY: "/dashboard/compliance/verify",
  /** C1: the till's PIN keypad (the kiosk lock screen). */
  CASHIER_PIN_SIGN_IN: "/login/pin",
  /** Hardware devices, paired tills and thermal receipt printers. */
  DEVICES: "/dashboard/devices",
  /** An owner or manager pairs this browser as a till. */
  DEVICE_PAIR: "/dashboard/devices/pair",
  /** The selling screen (till). */
  POS: "/pos",
  /** C2: count the opening float and open a shift. */
  POS_SHIFT_OPEN: "/pos/shift/open",
  /** C4 and C5: the blind cash-up, then the shift summary. */
  POS_SHIFT_CLOSE: "/pos/shift/close",
  /** Sales rung up offline that are waiting to sync, failed or in conflict. */
  POS_PENDING_SALES: "/pos/pending-sales",
  /** Every receipt issued across tills and devices. */
  SALES: "/dashboard/sales",
  /** Inventory & stock catalogue with FEFO batches. */
  INVENTORY: "/dashboard/inventory",
  /** Stock locations (warehouses, sales floors, reserve rooms). */
  INVENTORY_LOCATIONS: "/dashboard/inventory/locations",
  /** Stock transfer orders and dispatches between locations. */
  INVENTORY_TRANSFERS: "/dashboard/inventory/transfers",
  /** Store settings: tax, receipts, devices, plan. */
  SETTINGS: "/dashboard/settings",
  /** Staff roster, cashier PINs, and member invites. */
  STAFF: "/dashboard/staff",
  /** Custom roles creation, user positions, and scope. */
  ROLES: "/dashboard/roles",
  /** Granular capabilities matrix across POS, inventory, staff, and financials. */
  PERMISSIONS: "/dashboard/permissions",
  /** Shift logs, cash drawer float reconciliations, and rotations. */
  SHIFTS: "/dashboard/shifts",
  /** Sales and financial reports. */
  REPORTS: "/dashboard/reports",
  LEDGER: "/dashboard/ledger",
  APPROVALS: "/dashboard/approvals",
  DOCUMENTS: "/dashboard/documents",
  /** App appearance and theme settings. */
  APPEARANCE: "/dashboard/appearance",
  /** User profile, passkeys, sessions, and IAM security settings. */
  PROFILE: "/dashboard/profile",
  /** Platform tenant directory, queue health monitor, and support session grants. */
  ADMIN: "/admin",
  FORGOT_PASSWORD: "/forgot-password",
  ACCEPT_INVITATION: "/accept-invitation",
  CONTACT: "/#contact",
  WAITLIST: "#waitlist",
  FEATURES: "#features",
  ROADMAP: "#roadmap",
  FAQ: "#faq",
} as const;

export function getChecklistTaskRoute(taskId: string): string {
  switch (taskId) {
    case "add_product":
      return ROUTES.INVENTORY;
    case "first_sale":
      return ROUTES.POS;
    case "invite_cashier":
      return ROUTES.STAFF;
    case "connect_printer":
      return ROUTES.DEVICES;
    case "turn_on_payouts":
      return ROUTES.PAYOUTS;
    case "verify_business":
    case "compliance":
      return ROUTES.COMPLIANCE;
    case "reports":
      return ROUTES.REPORTS;
    case "adjust_stock":
      return ROUTES.INVENTORY;
    case "rotation":
    case "rota":
      return ROUTES.SHIFTS;
    default:
      return ROUTES.DASHBOARD;
  }
}

/** Error-envelope `code`s the UI reacts to by name (`getErrorCode`), rather than by status alone. */
export const API_ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
  RATE_LIMITED: "RATE_LIMITED",
  /** A wrong authenticator or backup code on `POST /v1/auth/step-up` (HTTP 401). */
  MFA_CHALLENGE_FAILED: "MFA_CHALLENGE_FAILED",
  /** A wrong password on `POST /v1/auth/step-up` (HTTP 422). */
  INVALID_CURRENT_PASSWORD: "INVALID_CURRENT_PASSWORD",
  /** The `X-Step-Up-Ticket` was missing, expired or already used (HTTP 403). */
  INVALID_STEP_UP_TICKET: "INVALID_STEP_UP_TICKET",
  /** Planned: `POST /v1/shifts/start` when this cashier already has an open shift. */
  SHIFT_ALREADY_OPEN: "SHIFT_ALREADY_OPEN",
  /** When no active shift exists for the cashier/device on `GET /v1/shifts/current`. */
  NO_ACTIVE_SHIFT: "NO_ACTIVE_SHIFT",
} as const;

/** Public contact & support info. */
export const PUBLIC_INFO = {
  SUPPORT_EMAIL: "hello@shikaly.app",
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

/**
 * Journey 4, the payouts verification gate. Bank codes are our own slugs until the backend publishes
 * its settlement bank list (Paystack's `GET /bank?country=ghana` is the likely source).
 */
export const PAYOUTS = {
  /** Roles that may verify the business and set where payouts land. */
  ROLES: ["owner", "business_administrator"] as readonly TMembershipRole[],
  /** How often the status is re-read while a submission waits for review. */
  REVIEW_POLL_MS: 5000,
  MAX_DIRECTORS: 10,
  /** Largest document the upload takes, and the file types it accepts. */
  MAX_UPLOAD_BYTES: 5 * 1024 * 1024,
  UPLOAD_MIME_TYPES: ["image/jpeg", "image/png", "application/pdf"],
  REGISTRATION_TYPES: [
    { value: "sole_proprietorship", label: "Sole proprietorship", hint: "A registered business name" },
    { value: "partnership", label: "Partnership", hint: "Two or more partners" },
    { value: "company", label: "Limited company", hint: "Limited by shares or guarantee" },
  ],
  DIRECTOR_ROLES: [
    { value: "owner", label: "Owner" },
    { value: "director", label: "Director" },
    { value: "partner", label: "Partner" },
    { value: "shareholder", label: "Shareholder" },
  ],
  BANKS: [
    { value: "absa", label: "Absa Bank Ghana" },
    { value: "access", label: "Access Bank Ghana" },
    { value: "adb", label: "Agricultural Development Bank" },
    { value: "boa", label: "Bank of Africa Ghana" },
    { value: "calbank", label: "CalBank" },
    { value: "cbg", label: "Consolidated Bank Ghana" },
    { value: "ecobank", label: "Ecobank Ghana" },
    { value: "fidelity", label: "Fidelity Bank Ghana" },
    { value: "fab", label: "First Atlantic Bank" },
    { value: "fnb", label: "First National Bank Ghana" },
    { value: "gcb", label: "GCB Bank" },
    { value: "gtbank", label: "Guaranty Trust Bank Ghana" },
    { value: "nib", label: "National Investment Bank" },
    { value: "omnibsic", label: "OmniBSIC Bank" },
    { value: "prudential", label: "Prudential Bank" },
    { value: "republic", label: "Republic Bank Ghana" },
    { value: "societe_generale", label: "Societe Generale Ghana" },
    { value: "stanbic", label: "Stanbic Bank Ghana" },
    { value: "standard_chartered", label: "Standard Chartered Ghana" },
    { value: "uba", label: "UBA Ghana" },
    { value: "umb", label: "Universal Merchant Bank" },
    { value: "zenith", label: "Zenith Bank Ghana" },
  ],
  MOMO_NETWORKS: [
    { value: "mtn", label: "MTN MoMo" },
    { value: "telecel", label: "Telecel Cash" },
    { value: "airteltigo", label: "AT Money" },
  ],
} as const;
