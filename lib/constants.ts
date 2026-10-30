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
  /** The till: pairing code entry, bootstrap, then the cashier's phone and PIN (no login needed). */
  TILL: "/till",
  /** Hardware devices, paired tills and thermal receipt printers. */
  DEVICES: "/dashboard/devices",
  /** The selling screen (till). */
  POS: "/pos",
  /** C2: count the opening float and open a shift. */
  POS_SHIFT_OPEN: "/pos/shift/open",
  /** C4 and C5: the blind cash-up, then the shift summary. */
  POS_SHIFT_CLOSE: "/pos/shift/close",
  /** Till writes waiting to sync, failed or in conflict. */
  POS_SYNC: "/pos/sync",
  /** Every receipt issued across tills and devices. */
  SALES: "/dashboard/sales",
  /** Inventory & stock catalogue with FEFO batches. */
  INVENTORY: "/dashboard/inventory",
  /** Add a product with its options, variants, prices and photos. */
  INVENTORY_PRODUCT_NEW: "/dashboard/inventory/products/new",
  /** Stock locations (warehouses, sales floors, reserve rooms). */
  INVENTORY_LOCATIONS: "/dashboard/inventory/locations",
  /** Stock transfer orders and dispatches between locations. */
  INVENTORY_TRANSFERS: "/dashboard/inventory/transfers",
  /** Suppliers named on stock receipts: rename and merge duplicates. */
  INVENTORY_SUPPLIERS: "/dashboard/inventory/suppliers",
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
  FEEDBACK: "/dashboard/feedback",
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
  /** Desktop app downloads for Windows and macOS. */
  DOWNLOAD: "/download",
  WAITLIST: "#waitlist",
  FEATURES: "#features",
  ROADMAP: "#roadmap",
  FAQ: "#faq",
} as const;

export function inventoryProductRoute(productId: string): string {
  return `${ROUTES.INVENTORY}/products/${productId}`;
}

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
  /** A wrong staff PIN on `POST /v1/till/pin-login` (HTTP 401, with `attempts_remaining`). */
  INVALID_PIN: "INVALID_PIN",
  /** Too many wrong PINs for this person on this till (HTTP 423, with `retry_after_seconds`). */
  PIN_LOCKED: "PIN_LOCKED",
  PAIRING_CODE_INVALID: "PAIRING_CODE_INVALID",
  PAIRING_CODE_USED: "PAIRING_CODE_USED",
  PAIRING_CODE_EXPIRED: "PAIRING_CODE_EXPIRED",
  DEVICE_TOKEN_INVALID: "DEVICE_TOKEN_INVALID",
  /** The till was revoked from the dashboard: its local data is wiped on the next contact. */
  DEVICE_REVOKED: "DEVICE_REVOKED",
  // A queued sync operation whose cashier is no longer a member, lost branch access or the authority it needs.
  SYNC_CASHIER_INVALID: "SYNC_CASHIER_INVALID",
  // A refund or other non-sale operation queued by a cashier who signed in offline.
  SYNC_OFFLINE_NOT_ALLOWED: "SYNC_OFFLINE_NOT_ALLOWED",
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
  /** `POST /v1/pos/checkout` (HTTP 202): the order waits on a card or mobile money payment. */
  ORDER_AWAITING_PAYMENT: "ORDER_AWAITING_PAYMENT",
  ORDER_COMPLETED: "ORDER_COMPLETED",
  PAYMENT_CANCELLED: "PAYMENT_CANCELLED",
  /** A card or mobile money tender on a business that collects payments manually (HTTP 422). */
  PAYMENT_METHOD_NOT_ALLOWED: "PAYMENT_METHOD_NOT_ALLOWED",
  /** Integrated payments are on but payout verification or the settlement account is incomplete (HTTP 422). */
  INTEGRATED_PAYMENTS_NOT_READY: "INTEGRATED_PAYMENTS_NOT_READY",
  PAYMENT_MISMATCH: "PAYMENT_MISMATCH",
  PAYMENT_AMOUNT_MISMATCH: "PAYMENT_AMOUNT_MISMATCH",
  INSUFFICIENT_STOCK: "INSUFFICIENT_STOCK",
  /** Cash-up while a card or mobile money payment is still waiting (HTTP 409). */
  PAYMENT_PENDING: "PAYMENT_PENDING",
  IDEMPOTENCY_KEY_REUSED: "IDEMPOTENCY_KEY_REUSED",
  IDEMPOTENCY_KEY_REQUIRED: "IDEMPOTENCY_KEY_REQUIRED",
  /** `POST /v1/subscriptions/change-plan` (HTTP 202): the plan change waits on an invoice payment. */
  PAYMENT_REQUIRED: "PAYMENT_REQUIRED",
  DOWNGRADE_SCHEDULED: "DOWNGRADE_SCHEDULED",
  PLAN_CHANGED: "PLAN_CHANGED",
  CANCELLATION_SCHEDULED: "CANCELLATION_SCHEDULED",
  SUBSCRIPTION_CANCELED: "SUBSCRIPTION_CANCELED",
  CANCELLATION_REVERTED: "CANCELLATION_REVERTED",
  INVOICE_PAYMENT_STARTED: "INVOICE_PAYMENT_STARTED",
  /** A branch, device, staff or location add past the plan's allowance (HTTP 402, with `limit_key`, `current`, `allowed`, `plan_code`). */
  PLAN_LIMIT_REACHED: "PLAN_LIMIT_REACHED",
  PLAN_NOT_AVAILABLE: "PLAN_NOT_AVAILABLE",
  PLAN_PRICE_UNAVAILABLE: "PLAN_PRICE_UNAVAILABLE",
  INVALID_SUBSCRIPTION_TRANSITION: "INVALID_SUBSCRIPTION_TRANSITION",
  SUBSCRIPTION_NOT_CANCELABLE: "SUBSCRIPTION_NOT_CANCELABLE",
  INVOICE_NOT_PAYABLE: "INVOICE_NOT_PAYABLE",
  INVOICE_NOT_FOUND: "INVOICE_NOT_FOUND",
} as const;

/** Public contact & support info. */
export const PUBLIC_INFO = {
  SUPPORT_EMAIL: "support@shikaly.app",
  PHONE_NUMBER: "+233599835538",
  PHONE_DISPLAY: "+233 59 983 5538",
  WHATSAPP_NUMBER: "233599835538",
  SITE_NAME: "Shikaly",
  SUITE_NAME: "BetaForge Business Suite",
  COMPANY_NAME: "BetaForge Labs",
  LAUNCH_TARGET: "Q1 2027",
} as const;

/** The owner's three sign-up steps, shown on each step's brand panel. */
export const ONBOARDING = {
  STEPS: ["Create your account", "Confirm your email or phone", "Set up your store"],
  /** Seconds before "Send a new code" unlocks. */
  RESEND_COOLDOWN_SECONDS: 45,
} as const;

/**
 * Journey 4, the payouts verification gate. Banks and mobile-money networks come from the
 * payment provider through `payments/banks`.
 */
export const PAYOUTS = {
  /** Roles that may verify the business and set where payouts land. */
  /** How often the status is re-read while a submission waits for review. */
  REVIEW_POLL_MS: 5000,
  /** Largest document the upload takes, and the file types it accepts. */
  MAX_UPLOAD_BYTES: 5 * 1024 * 1024,
  UPLOAD_MIME_TYPES: ["image/jpeg", "image/png", "application/pdf"],
  REGISTRATION_TYPES: [
    { value: "sole_proprietorship", label: "Sole proprietorship", hint: "A registered business name" },
    { value: "partnership", label: "Partnership", hint: "Two or more partners" },
    { value: "company", label: "Limited company", hint: "Limited by shares or guarantee" },
  ],
} as const;
