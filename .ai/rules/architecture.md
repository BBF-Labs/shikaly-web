# Shikaly Web Architecture (PWA & Dashboard)

Governs: `app/**`, `components/**`, `hooks/**`, `interface/**`, `services/**`, `lib/**`.

---

## 1. Application Overview

**Shikaly Web** is an installable, offline-capable Progressive Web App (PWA) built with **Next.js (App Router)**, **TypeScript**, **TanStack Query**, **TanStack Table**, **nuqs**, **Zustand**, and **Tailwind CSS**. It serves as the primary point-of-sale, inventory, reporting, and store management interface for retail merchants of every business type (pharmacy, fashion, electronics, supermarket and more).

### Primary Capabilities (SRS Phase 1)
- **Point of Sale (POS)**: Rapid scanning, search, cart management, cash/card/momo tender, splits, and discounts (SRS-POS-FR-001..004).
- **Thermal Receipt Printing**: ESC/POS printing over Web Bluetooth (BLE) and WebUSB, plus browser print dialog and digital PDF receipts (SRS-POS-FR-011, 012).
- **Offline Resilience**: Offline caching of products and carts in IndexedDB/localStorage, with queued synchronization upon reconnection (SRS-SYN-FR-007..010).
- **Inventory & Batches**: Branch stock, FEFO batch and expiry tracking, and controlled-substance compliance for pharmacies (SRS-INV-FR-001..010).
- **Shift & Cash Reconciliation**: Cash drawer open/close with expected vs. counted cash-up (SRS-POS-FR-006).
  Shifts are gated on the `drawer_shifts` business capability (`useBusinessCapabilities`, `DRAWER_SHIFTS_CAPABILITY` in `lib/pos-gate.ts`), never a setting. Without it the till skips the shift gate and sends `shift_id: null`; with it the full gate applies. While capabilities are unresolved the gate shows the neutral loader (never the till, never a skipped gate).

---

## 2. Directory Layout & Architecture Roles

```
shikaly-web/
├── app/                  # Pure Next.js route files only: page.tsx, layout.tsx, loading.tsx
├── components/
│   ├── auth/             # Account screens (sign-in, sign-up, MFA): layouts, forms, their own light palette
│   ├── dashboard/        # Route containers (read/write managers) and domain UI sections
│   ├── layout/           # Global header, sidebar, navigation, access guards
│   ├── pos/              # Point of sale cart, barcode listener, tender modals
│   ├── tables/           # TanStack table engine, column definitions, pagination
│   └── ui/               # Reusable primitive UI components (shadcn / Radix primitives)
├── hooks/                # React hooks: use-<domain>.ts queries, use-<domain>-actions.ts mutations
├── interface/            # TypeScript interfaces (I/T prefix) per API domain
├── lib/                  # Navigation, route access, auth store, query keys, constants
├── services/             # Axios API service functions returning unboxed data
├── providers/            # React Query provider, Theme provider, PWA offline provider
└── utils/                # Axios instance, formatting helpers, CN class merger
```

### Core Architecture Rules

1. **Pages are Pure**: `app/**/page.tsx` renders a single route container component. No business logic, direct API calls, or ad-hoc layouts inside `app/` files.
2. **Writes in Route Containers**: Only route containers (in `components/dashboard/`) or dedicated action hooks trigger mutations and state updates. Child components receive data and callback props purely.
3. **Table State in URL**: Search queries, filters, and pagination are stored in URL search parameters via `nuqs` and `useTableUrlState` so URLs remain shareable and state survives page reload.
4. **Offline Outbox with Idempotency**: Offline till writes (sales, shift open/close, refunds) queue in the IndexedDB outbox with client-generated UUID operation ids before sync (SRS-SYN-FR-003, SRS-SYN-FR-007). See `state-and-storage.md`, "Till data → IndexedDB".
5. **No Floating Point Money**: Monetary values are integer minor units. Format with `formatMoney` / `useBusinessCurrency().format` and convert typed amounts with `parseMoney` / `majorToMinor` using the currency exponent (`ref_currencies.decimals`); never divide by a hardcoded 100 and never hardcode a currency. Never do math with raw floats.

   Recorded decision: components may call the read-only presentation hooks `useBusinessCurrency` and `useBusinessCapabilities` (cache-backed, no fetching of their own); migrating ~40 components to receive formatters as props would have been churn with no gain. Direct `use*Query` calls in components stay banned (`tests/architecture`). The same goes for `useTillPaperWidth` (`hooks/use-till-paper-width.ts`): every thermal slip (receipt, refund, Z-report) sizes itself to this till's roll, so the slips read it rather than threading the width through each route.
6. **UI Primitives are Mandatory**: Native `<button>`, `<input>`, `<select>`, and custom modal overlays are strictly prohibited when a primitive exists under `components/ui/` (`Button`, `Input`, `Select`, `Dialog`, etc.). See [`.ai/rules/ui.md`](ui.md) for full design system and styling standards.

### Account screens (`app/(auth)/**`, `components/auth/`)

The sign-in, sign-up and MFA screens use their own light palette (`cream`, `ember`, `forest`, `mint`,
`charcoal`, `stone`, … in `app/globals.css`) and fonts (`font-display` Bricolage Grotesque, `font-body`
DM Sans), independent of the app's light/dark theme — the root layout defaults to dark, and these
screens must stay light. Build them from `components/auth/` (imported through its barrel), not the
shadcn `components/ui/` inputs, whose `dark:` variants would leak in. The auth request and response
types in `interface/auth.interface.ts` are hand-written (`identifier` for email-or-phone is a guess):
confirm them against the backend when its spec publishes the routes.

### Onboarding and tenancy contracts (hand-written)

The sign-up's verify and store steps, the portal and the dashboard shell are built ahead of the
backend: `POST /v1/auth/verify/send`, `POST /v1/auth/verify` and the Google redirect don't exist yet,
and `/v1/businesses/**` returns 501. Their shapes in `interface/tenancy.interface.ts` and
`IRegisterRequest`'s `phone`/`password_confirmation` are guesses from the onboarding spec (§21) —
confirm them against real responses when MOD-TEN and the verify routes land, then drop this note.
Regions are plain names (the reference API has no region ids yet). The active business travels as
the `X-Business-ID` header, set once on the shared client from `useScopeStore`.

### Card and MoMo-prompt tenders (pending payments)

`POST /v1/pos/checkout` with a `paystack_card` or `paystack_mobile_money` tender answers HTTP 202
`ORDER_AWAITING_PAYMENT`; cash and manual MoMo still answer 201. `checkoutRequest` returns a
discriminated `TPosCheckoutResult` (`completed` | `awaiting`) built by `classifyCheckoutResponse`
(`lib/pos-payments.ts`), so callers never inspect HTTP status themselves.

- **The sale completes only when the order's status is `completed`** (the `finishSale` path). A socket
  `.payment.updated` event is only a hint to re-read `GET /v1/pos/orders/{order}`; never complete a
  sale from the event payload.
- **State lives in `pendingPaymentReducer`** (`lib/pos-pending-payment.ts`), driven by
  `usePendingPaymentActions` (the till page's action hook). `PendingPaymentDialog` is presentational.
  The order is polled every few seconds only while a payment is pending and the realtime socket is
  not connected.
- **Cancel and expiry** both call `POST .../payment/cancel`, which is idempotent and may answer
  `ORDER_COMPLETED` when the provider was in fact paid; the cart stays intact until a completed order
  clears it. A failed or cancelled payment voids the whole order, so "try another tender" reopens a
  fresh tender dialog (split cash parts are re-entered).
- **Provider tenders are never queued offline.** `decideTenderOptions` disables card and MoMo prompt
  offline and for `manual_only` businesses (`payment_collection_mode`); cash and manual MoMo stay.
  A network error on a provider checkout shows an error and keeps the idempotency key; it never
  falls into the offline queue.
- **Error codes** (`PAYMENT_PENDING`, `INTEGRATED_PAYMENTS_NOT_READY`, ...) map to copy in
  `describePaymentError` / `describePosError`; cash-up surfaces `PAYMENT_PENDING` that way.
  `INTEGRATED_PAYMENTS_NOT_READY` also shows a link to the payout settings for owner roles.

### Subscription billing

`POST /v1/subscriptions/change-plan` and `.../invoices/{invoice}/pay` start a provider charge for an
invoice; the plan only changes once the invoice is `paid`.

- **Card checkout uses the Paystack inline popup** (`lib/paystack-inline.ts`): the access code is the
  last path segment of the charge's `authorization_url`, resumed with `resumeTransaction` (no public
  key needed); if the popup can't open it falls back to the hosted page in a new tab. The popup's
  success hands off to `/dashboard/payment/callback` (`lib/payment-callback.ts`), which shows the
  invoice status and redirects after `PAYMENT_CALLBACK_REDIRECT_SECONDS` (60) or on the button. The
  provider webhook, not the popup, settles the invoice. `redirect` is validated with `getSafeRedirectUrl`.

- **Invoice status is the source of truth.** `useBillingActions` (the settings page's action hook)
  polls `GET /v1/subscriptions/invoices` every `BILLING_POLL_MS` while a payment is waiting and
  settles `billingPaymentReducer` (`lib/subscription-payment.ts`) from it. The backend broadcasts
  `payment.updated` only on a till's device channel, so a dashboard session has no realtime hint for
  these charges; add one when the backend publishes it on the business channel.
- **Every write sends an `Idempotency-Key`** from `createAttemptKeys`; a retry of the same attempt
  reuses it, success settles it.
- **Errors** map through `describeSubscriptionError` (`lib/subscription-billing.ts`). An HTTP 402
  `PLAN_LIMIT_REACHED` from any mutation opens the shared `PlanLimitDialog` (the query client's
  `MutationCache.onError` writes `usePlanLimitStore`); callers don't handle it themselves.
- **Manage actions** need `subscriptions.manage` (`can(authorities, ...)`); without it the billing
  panel is read-only.
- **Pre-emptive plan limits.** Where a person adds a branch, till, staff seat or storage location, the
  page calls `usePlanLimitGuard(limitKey)` (`hooks/use-plan-limits.ts`: usage from the existing lists,
  allowance from the current subscription, or the plan's `max_non_branch_locations` for locations) and
  passes `planLimit` / `onPlanLimitReached` to the view. At the limit the add button stays visible,
  a `PlanLimitNote` explains why and the click opens the shared `PlanLimitDialog` instead of the form.
  Counts mirror the backend (`EnforceEntitlement`): all branches, un-revoked devices, active staff plus
  pending invitations, live branchless locations. A guard is `null` until usage and allowance load, so
  nothing is blocked early. This is a hint only; the backend 402 stays the authority.
- **The landing pricing comes from the plans API only.** `selectLandingPlans` picks flex, growth and
  enterprise (else the three lowest active tiers); `PricingSection` shows skeletons while loading and an
  empty/retry state otherwise. There is no hardcoded plan list: plan limits and prices change in the
  backend seeder, so a copy here drifts.
- **Realtime waits for the business scope.** `useRealtime` reads the profile and businesses only once
  `shouldResolveRealtimeScope` holds (hydrated, a token, a business chosen by the dashboard layout), so
  public pages never fire those requests.

### Public pay page (`/pay`, `/pay/[token]`)

A customer-facing, unauthenticated route group `app/(public)` (no dashboard layout, mobile-first,
store-branded by the link's `store_name`). Contract: `GET /v1/pay/links/{token}`, `POST .../checkout`
(with `Idempotency-Key`), `GET .../status`, `POST /v1/pay/lookup` (`services/pay.service.ts`,
`interface/pay-link.interface.ts`).

- **Public requests carry no session.** `PAY_ENDPOINTS.base` is in `UNAUTHENTICATED_ENDPOINTS`, so
  `utils/axios.ts` attaches no `Authorization`/`X-Business-ID`, and a 401 from a public endpoint never
  triggers the refresh-and-redirect-to-sign-in path (the response interceptor skips unauthenticated
  endpoints). Keep any new public endpoint in that list.
- **Checkout mode drives the UI** (`classifyPayCheckout`, `lib/pay-link.ts`): `inline` opens the
  Paystack popup from the access code (`openPaystackAccessCode`), falling back to the `https`
  `authorization_url` if it cannot open; `momo_prompt` shows the prompt text; `redirect` navigates.
  An unsafe or missing URL is `invalid`, never followed. `payFlowReducer` holds the flow;
  `usePayActions` is the page's action hook.
- **Status is polled, not trusted from the popup.** `GET .../status` polls every `PAY_STATUS_POLL_MS`
  only while a payment awaits confirmation (or the link is `pending`) and stops at `paid`, `failed` or
  `expired`. On `paid` the page runs the 60 second countdown (`PAYMENT_CALLBACK_REDIRECT_SECONDS`) to
  `resolvePayReturnTarget` (`?return=`): a safe internal path that is never an authenticated area, else `/`.
- **No gate flash, no ids.** The page shows a neutral skeleton until the link loads, then either the
  link or a generic "isn't available" card. Only store name and order ref are shown; the token and the
  provider reference are never rendered. Lookup errors are generic for every non-429 failure so they
  don't reveal whether an order exists; 429 gets its own rate-limit message.

- **Pairing a till needs a PIN.** Both pairing surfaces (`DevicePairForm` on Devices > Pair and `SellDeviceGate` on the till
  page) take a `requirePin` flag. It is true when the signed-in person's staff record (`useStaffListQuery`) has no PIN, even if
  other tills already exist. The PIN is then required, and is saved with `useSetStaffPinMutation` right after the till is claimed.
  The desktop app follows the same rule when it registers a till.

## Variants, options and images in selling and stock (decisions)

- **A variant is what is sold, counted and received.** Cart lines, held carts, checkout and return items, cart-session
  and shop-cart ops, offline sales, stock receipts, adjustments, transfer lines and labels are all keyed by `variant_id`;
  there is no `product_id` in any request body. A product with no options has exactly one variant, so single-variant
  products behave as before.
- **The till catalogue groups by product, the cart holds variants.** `toPosProduct` (`lib/pos-catalogue.ts`) turns
  `GET /v1/products` into `IPosProduct` (image, options, price range, `variants: IPosSellable[]`); `IPosCartLine.item` is
  the `IPosSellable` and its `display_name` ("iPhone XR, Red / 128GB") is the only name shown on lines, receipts and the
  customer screen. A product with more than one variant opens `VariantPicker`; one variant adds directly. A scan resolves
  to the exact variant (`findSellableByCode` offline, `matched_variant_id` online) and never opens the picker.
- **Option chips use `lib/variant-options.ts`** (shared by the till and the shop): a value is "sold out" when every variant
  that has it together with the rest of the selection is out of stock, and disabled only when no variant has it.
- **Photos use `ProductImage`** (`components/ui/product-image.tsx`): `next/image` with `fill unoptimized` (the server already
  made the thumb and medium renditions, so the optimizer adds nothing and refuses localhost in dev) and a neutral tile
  when there is no photo or it fails to load.
- **Stock lists are per variant.** The inventory list shows one row per product and expands to its variants; low stock is
  decided per variant from its own threshold (falling back to the product's). Dialogs pick a variant with `VariantSelect`.
- **Reports name variants from the server** (`sales-by-variant` carries `display_name` and `sku`); never rebuild names
  from the stock valuation list.

## Till sounds

- Sound effects go through `playSound(event)` (`lib/sounds.ts`) or `useSound()` in a component; never a new `AudioContext` or `navigator.vibrate` call elsewhere. Events are a fixed list (`TSoundEvent`); a new one gets a file and a level there.
- The files are `public/sounds/*.wav`, made by `node scripts/generate-sounds.mjs` (keep each under 30KB). Change a sound by editing the script and regenerating, not by hand.
- Browsers only play audio after a person interacts: the files are fetched up front and the context is created and resumed on the first tap or key press, so a sound before that is silently skipped.
- Mute and volume are per till, at `STORAGE_KEYS.POS_SOUND`, changed from the till header's Sounds menu. Muting stops sound but not the buzz on scan, payment and error.

## Generated codes and numbers (decisions)

- **One generator, server-side.** SKU, barcode, batch, invoice, purchase-order and supplier-reference values come from
  `POST /v1/identifiers/generate` using the business's templates (Settings > General > Numbering). Never build a code in
  the client. Pages pass a `TGenerateIdentifier` callback (from `useIdentifierActions`) down; fields render
  `GenerateIdentifierButton` (`Hash` icon) beside the input.
- **Preview vs reserve.** SKUs and barcodes are previewed (nothing reserved; the backend re-checks uniqueness on save).
  Sequence-backed numbers (batch, invoice, purchase order, supplier reference) are reserved, so each click is a new number.

## Till pairing and offline (decisions)

- A till is paired with a one-time code from the dashboard's Devices page ("Pair till"), entered or
  scanned on the public `/till` page; no account login happens on the till. `/till` then downloads
  every bootstrap section with one progress row each, and cashiers sign in with phone (E.164) and PIN.
  There is no staff picker and no `/login/pin`; a locked or signed-out till goes to `/till`.
- The service worker is Serwist via `@serwist/turbopack`: the source is `service-worker/sw.ts`
  (its own `tsconfig.json`, excluded from the app's), served by the route handler
  `app/serwist/[path]/route.ts` at `/serwist/sw.js` and registered on every page by
  `providers/service-worker-provider.tsx` (with `reloadOnOnline` off, so a returning connection never
  throws away a cart). It precaches `_next/static`, the till shells (`/till`, `/pos`, `/pos/sync`,
  `/pos/shift/*`), fonts, logos and sounds; navigations and RSC payloads are network first with the
  cache as fallback; cross-origin API responses are never cached. A failed page load falls back to
  a till shell only under `/till` or `/pos`; a catch-all `document` fallback would serve the till for
  every public page whenever a fetch fails. The push and notification-click
  handlers live in the same worker; `hooks/use-push-alerts.ts` only subscribes.
- In development the worker registers but caches nothing (every route is `NetworkOnly` and there is
  no precache manifest). To test offline, run `npm run build && npm run start`, open `/till`, pair,
  then switch DevTools → Network to Offline and reload.

## Phone numbers

The backend stores every phone as E.164 (`+233244123456`). Phone fields use `PhoneInput`
(`components/ui/phone-input.tsx`): it formats as you type in the region's national format and hands
the form E.164 once the number parses, or the raw text until then so validation can flag it. The
region defaults to `DEFAULT_PHONE_REGION` (`GH`) unless the screen knows the country. Validate with
`isValidPhone`, send with `toE164`, show stored numbers with `formatNational`, and pass an
email-or-phone field through `normalizeIdentifier` (all in `lib/phone.ts`). Don't hand-roll dial-code
prefixes or digit counts.
