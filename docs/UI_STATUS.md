# Shikaly Web — UI status

**Repo:** `shikaly-web`  
**Branch baseline:** `develop`  
**Last reviewed:** 2026-09-27

This is a short snapshot of the user-facing app. Check the routes, services, and hooks for current
implementation details; use the linked GitHub tracking issues for remaining work.

Local run: `make up` or `npm run dev` → <http://localhost:3000>. See [tooling](../.ai/rules/tooling.md)
for commands and checks.

## Routes

| Route | Status | Notes |
|---|---|---|
| `/login` | Live UI | Sign-in (email or phone + password) against `POST /v1/auth/login`, with passkey and cashier-PIN entry points; MFA logins continue to `/verify`, finished ones to `/portal`. |
| `/signup` | Live UI | Owner sign-up (step 1 of 3): name, business, work email, phone, confirmed password, Google button. `POST /v1/auth/register` signs straight in. |
| `/signup/verify` | UI, backend pending | Step 2: 6-digit code by email or SMS with resend cooldown. `verify/send` and `verify` routes aren't on the backend yet. |
| `/signup/store` | UI, backend pending | Step 3: country (reference API) → currency/tax/phone format, business code, category, main branch region and digital address. `PUT /v1/businesses/{business}` is a 501 stub. |
| `/portal` | UI, backend pending | Business picker for people in more than one business; one business skips straight through. Sets `X-Business-ID`. `GET /v1/businesses` is a 501 stub. |
| `/dashboard` | UI, backend pending | "Dashboard unlocked" home: shop-ready card, today's totals, setup checklist, payouts verification card. Branch switcher for owners/managers, read-only branch badge for branch-bound staff. |
| `/verify` | Live UI | Second sign-in step: code-app code, backup code or passkey against `POST /v1/auth/mfa/challenge`. |
| `/` | Live | "WE LAUNCH SOON!" responsive landing page with Hero, live countdown timer, interactive product preview, feature grid, launch roadmap, early-access waitlist form, FAQ, header, and footer. |

## Primitives & Design System

- Full Radix/shadcn component library retained under `components/ui/` (35 components).
- Tenancy & Effective Scope: `useScopeStore` (business and branch tenancy, multi-tenant persistence under `tenancy.scope`).
- Authorization & Permissions: `can()`, `canAll()`, `canAny()`, `hasRole()`, `useAuthorization()`, and `<RequirePermission />`.
- Architecture compliance: 27/27 architecture tests passing cleanly under `tests/architecture/`.

## API conventions

Frontend API calls go through `services/` and the shared Axios client. Query/mutation hooks live in
`hooks/`; endpoint paths are catalogued in `lib/api-endpoints.ts`. After backend API changes, follow
the type and coverage workflow in [`.ai/rules/tooling.md`](../.ai/rules/tooling.md).

When a route's status changes, update this table in the same change. Avoid copying detailed
implementation descriptions here; keep those with the route or its tracking issue.
