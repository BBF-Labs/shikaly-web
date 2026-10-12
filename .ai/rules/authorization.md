# Authorization, Roles & Permissions — Shikaly Web

Governs: `lib/authorization.ts`, `lib/navigation.ts`, `hooks/use-auth.ts`, `hooks/use-authorization.ts`, route guards.

---

## 1. Role Hierarchy (SRS §1.5, SRS-IAM-FR-016)

Shikaly separates **Platform Roles** from **Business Roles**:

### Platform Roles (BetaForge Platform Level)
- `system_administrator`: Manages platform tenants, queues, releases. By default CANNOT view merchant business data (sales/stock/staff) (SRS-IAM-FR-017).
- `platform_reviewer`: Reviews and verifies business KYC & compliance submissions (SRS-CMP-FR-006).

### Business Roles (Merchant Level)
- `owner`: Full business authority, approves sensitive changes, views audit logs, configures settlement.
- `business_administrator`: Day-to-day configuration, product catalogue, staff setup.
- `manager`: Approves refunds and overrides, manages cash shifts and counts.
- `cashier`: Builds carts, executes sales, accepts tender, issues receipts (SRS-IAM-FR-005).
- `stock_clerk`: Receives stock, records counts and adjustments, tracks expiry dates.

---

## 2. Route Access & Guards

- `NAV_ITEMS` in `lib/navigation.ts` specifies the `access` requirement for each route.
- `DashboardLayout` checks `meetsAccessRequirement(userAuthorities, routeAccess)` before rendering children.
- If unauthorized, render `<AccessDenied />` rather than a blank screen or broken redirect.
- Cashiers on registered devices can unlock the POS using their 4-6 digit cashier PIN (SRS-IAM-FR-005).

---

## 3. Step-Up Authentication (SRS-IAM-FR-020..023)

Sensitive actions (changing payout accounts, role edits, 2FA disable, high-value refunds) require a fresh TOTP or passkey challenge ticket before execution, even if already signed in. The client passes this single-use ticket in the `X-Step-Up-Ticket` header.
