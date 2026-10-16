# Shikaly Web — UI Status & Architecture Snapshot

**Repo:** `shikaly-web`  
**Branch baseline:** `develop`  
**Last reviewed:** 2026-10-16

This document is a comprehensive status report on the user-facing web app (PWA & Management Suite). For technical specifications and design system rules, see [`.ai/rules/ui.md`](../.ai/rules/ui.md) and [`.ai/rules/architecture.md`](../.ai/rules/architecture.md).

Local run: `make up` or `npm run dev` → <http://localhost:3000>.

---

## 1. Routes & Application Status

### Public & Authentication
| Route | Status | Notes |
|---|---|---|
| `/` | Live UI | Responsive landing page with Hero, live countdown timer, interactive product preview, feature grid, launch roadmap, waitlist form, FAQ, header, and footer. |
| `/login` | Live UI | Sign-in (email/phone + password) with passkey and cashier quick PIN toggle. MFA users route to `/verify`, single-store users skip to `/dashboard`, multi-store users route to `/portal`. |
| `/login/pin` | Live UI | Fast cashier till unlock with numeric keypad for store personnel on shared POS terminals. |
| `/signup` | Live UI | Business owner onboarding (Step 1/3): full name, business name, work email, phone, confirmed password, Google OAuth trigger. |
| `/signup/verify` | Live UI | Verification code challenge (Step 2/3): 6-digit OTP via SMS or email with auto-resend cooldown. |
| `/signup/store` | Live UI | Store configuration (Step 3/3): country selection, statutory currency, business code, category, main branch region, and Ghana digital address. |
| `/auth/callback` | Live UI | OAuth callback listener for Google sign-in. Processes query tokens, sets auth state in `useAuthStore`, and redirects to `/portal` or `/dashboard`. |
| `/forgot-password` | Live UI | Password recovery flow with OTP verification and new password creation. |
| `/verify` | Live UI | Multi-factor authentication challenge supporting TOTP authenticator app, SMS backup code, and WebAuthn passkey factors. |
| `/portal` | Live UI | Multi-tenant business switcher for users with memberships across multiple legal entities. Sets `X-Business-ID` on the shared Axios client. |

### Dashboard & Back-Office Suite (`/dashboard/*`)
| Route | Status | Notes |
|---|---|---|
| `/dashboard` | Live UI | Executive home: live revenue totals, today's order counts, quick-action tiles, setup checklist, and GRA compliance banner. |
| `/dashboard/sales` | Live UI | Sales ledger: live order transactions, held cart recovery, date filtering, payment breakdown, and receipt inspection. |
| `/dashboard/inventory` | Live UI | Stock management: product catalog, low stock alerts, FEFO batches with expiry dates, and blind stock count submission. |
| `/dashboard/staff` | Live UI | Staff roster: personnel cards, till unlock PIN status, branch assignment, role tags, and SMS invitation modal. |
| `/dashboard/roles` | Live UI | Role manager: owner, manager, cashier, stock clerk privilege scopes and custom role definition. |
| `/dashboard/permissions` | Live UI | Permission matrix: granular capability viewer across POS, inventory, payments, reports, and settings. |
| `/dashboard/shifts` | Live UI | Rota & shifts: active cashier drawer sessions, time card logs, expected vs. actual float, and variance reports. |
| `/dashboard/reports` | Live UI | Financial reporting: sales summaries, GRA statutory tax breakdown, payment method distribution, and category performance. |
| `/dashboard/payouts` | Live UI | Merchant settlement overview: available payout balances, payout bank accounts, and disbursement schedules. |
| `/dashboard/compliance` | Live UI | Merchant verification (KYC/KYB): GRA TIN registration, business registration certs, director details, and bank account setup. |
| `/dashboard/appearance` | Live UI | Appearance hub: Dark/Light/System theme toggles, curated color theme accents (Forest, Teal, Ember, Indigo), navigation styles, and font sizing. |
| `/dashboard/profile` | Live UI | User profile: personal details, account credentials, active security sessions, and WebAuthn passkeys. |
| `/dashboard/settings` | Live UI | Store settings: business general info, tax pricing mode (inclusive/exclusive), receipt header/footer, and offline sale limits. |
| `/dashboard/labels` | Live UI | Barcode workspace: printable thermal labels, custom sticker layouts, and barcode scanner test tool. |

### Point of Sale Terminal (`/pos/*`)
| Route | Status | Notes |
|---|---|---|
| `/pos` | Live UI | Fullscreen retail POS: keyboard shortcuts (F2 search, F4 hold, F8 pay, F9 return, Esc close), live barcode scanning listener, cart adjustments, discounts, and multi-tender checkout modal (Cash, Card, Mobile Money, Split). |
| `/pos/shift/open` | Live UI | Drawer opening flow: cash float input, denomination breakdown, and shift verification. |
| `/pos/shift/close` | Live UI | End-of-shift reconciliation: blind cash-up counting, expected vs. counted variance calculation, and managerial handover notes. |

---

## 2. Primitives & Design System Standards

- **Strict UI Primitives Rule**:
  - All native `<button>`, `<input>`, `<select>`, and custom modal overlays are strictly prohibited.
  - Components must use `@/components/ui/button`, `@/components/ui/input`, `@/components/ui/select`, `@/components/ui/card`, `@/components/ui/dialog`, `@/components/ui/sheet`, `@/components/ui/dropdown-menu`, etc.
  - Interactive buttons incorporate physical 3D press-depth (`shadow-[2px_2px_0_var(--color-charcoal)] hover:translate-y-[-1px] active:translate-y-[1px]`).
- **Design Tokens**:
  - Standard brand tokens: `forest`, `mint`, `charcoal`, `sand`, `ember`, `stone`.
  - Auth screens use a dedicated light palette (`sand`, `forest`, `ember`, `charcoal`) with a zero-scroll single-viewport layout.
  - Dashboard and POS views fully support adaptive light/dark modes using semantic CSS variables (`bg-background`, `text-foreground`, `bg-card`, `border-border`).
- **Tenancy & Scope**:
  - `useScopeStore` persists active `businessId` and `branchId` to `localStorage` under `tenancy.scope` and automatically sets `X-Business-ID`.
- **Authorization Engine**:
  - Fine-grained permission checks via `can()`, `canAll()`, `canAny()`, `hasRole()`, `useAuthorization()`, and `<RequirePermission />`.

---

## 3. Quality & Verification Metrics

- **TypeScript Compilation**: `npx tsc --noEmit` → **0 errors**.
- **Architecture Test Suite**: `npm run test:architecture` → **27/27 passing**.
  - Enforces pure route files in `app/`, write operations restricted to route containers, no barrel file in `components/ui/`, centralized storage helpers, and canonical import rules.
- **Unit Test Suite**: `npm run test:unit` → **202/202 passing**.
- **API Coverage**: Mapped against backend OpenAPI spec via `lib/api-endpoints.ts` and query factory keys.
