# Data Fetching

## The service/hook split

Every backend call goes through two layers, never one:

- **`services/*.service.ts`** — one plain function per endpoint. No React, no `"use client"`, no
  knowledge of caching or loading state. It calls the shared HTTP client and returns the typed
  response body.
- **`hooks/use-*.ts`** — wraps exactly one service function per `useMutation`/`useQuery`. A
  component never calls a `services/*` function directly, and a hook never calls the HTTP client
  directly — always through the service layer.

Don't merge the two layers, even though inlining the API call straight into the `useQuery`/
`useMutation` call is a common shortcut elsewhere — keeping them separate means the request itself
is a plain function, testable and reusable without React Query (or a component) in the picture at
all.

### Route action hooks are the one exception to "one service function per hook"

`hooks/use-<area>-actions.ts` (`useAdministrationActions`, `usePropertiesActions`,
`useZoneAssignActions`) composes several of the per-endpoint mutation hooks above, plus their toasts
and pending flags, for one route's page. It never calls a service or the HTTP client itself, only
the mutation hooks, so the service/hook split still holds underneath. Only a page may call one; no
component may (see `architecture.md`, "Components are pure by default").

## The shape of a hook

- **Typing**: a service function already declares its own parameter and return types, so a hook
  wrapping it doesn't restate them as explicit `useQuery<T, Error>`/`useMutation<T, Error, V>`
  generics — TypeScript infers them from the `queryFn`/`mutationFn` you pass in. Only add explicit
  generics if you're calling something that isn't already typed at its own definition (the shared
  HTTP client directly, for instance) — that's a sign the call should probably go through a typed
  service function instead.
- **`staleTime`**: a query overrides the app-wide default (`state-and-storage.md`) per call when
  this particular read is known to change faster or slower than that baseline — don't leave every
  query on the same default without considering whether that's actually right for it.
- **Invalidate what you mutate**: a mutation hook whose result should invalidate a cached read
  takes a `useQueryClient()` and calls `queryClient.invalidateQueries({ queryKey:
  queryKeys.<feature>.all })` in its `onSuccess` — see `state-and-storage.md` for why
  invalidate-and-refetch is the default over patching the cache manually.
- **One-line doc comment per exported hook**, stating what it does — not how (the body already
  shows that).

## Cross-cutting request behavior

Behavior every request needs — auth headers, retry-on-failure, logging — belongs on the shared
HTTP client as an interceptor, implemented once, not reimplemented per service file. A service
function that needs an authenticated request just uses the same shared client export and gets that
behavior automatically; it never sets its own headers or handles a failed-auth response itself.

The client's setup and its interceptors live together in one file, following the same "one file
per concern" rule as everywhere else (`architecture.md`).

**Token refresh (decision).** A 401 on a session request refreshes once (`utils/axios.ts`, helpers in
`lib/auth-refresh.ts`):

- Only a refresh the server *rejects* signs the person out: HTTP 401/403 with a refresh-rejection code
  (`TOKEN_REUSE_DETECTED`, `ACCOUNT_SUSPENDED`, ... see `REFRESH_REJECTION_CODES`) or with no code.
  A network error, timeout, 429 or 5xx keeps both tokens and rejects with the *original* request's
  error, so a deploy or a dropped connection never logs anyone out.
- Refreshes are serialized across tabs with `navigator.locks.request("auth-refresh", ...)`, falling
  back to one shared promise per tab. Inside the lock the stored access token is re-read first: if
  another tab already rotated it, that token is used instead of spending the refresh token again
  (the backend also accepts a just-rotated token for a short grace window).

**The health ping is the one request outside the shared client (decision).** `pingApiRequest`
(`services/health.service.ts`) checks reachability with an opaque `no-cors` `fetch` of the API
origin's `/up`: that route lives outside `/api`, sends no CORS headers and carries no session, so
the interceptors have nothing to add. Don't copy the pattern for any request that reads a body.

## Retry policy

React Query's default (3 retries with ~1s/2s/4s backoff on *every* error) turned a 403 into four
identical requests and kept the loading state up for ~7s, so `makeQueryClient()`
(`lib/query-client.ts`) sets one policy for every query, `shouldRetryQuery`:

- **Never retry a 4xx** (401, 403, 404, 422, …) — repeating the request can't change the answer.
  The exceptions are **408** and **429**, which can clear on their own.
- **Retry a network error, a timeout (no response at all) and any 5xx, at most twice** — 3 requests in
  total (`failureCount < 2`).
- **Mutations never retry** (`mutations.retry: false`, also the library default). A write is retried
  by the user, with the same `Idempotency-Key` where the endpoint takes one.

User-facing error text never shows server internals: `describeRequestError`, `getErrorMessage` and the auth mappers pass the backend's `message`/`recovery_hint` through `userSafeMessage` (drops SQL, class names, status lines, JSON, anything over 220 chars) and fall back to plain copy. Don't render `error.message` directly in a toast or inline error.

Errors are classified with the helpers in `lib/errors.ts` (`getErrorStatus`, `isForbiddenError`,
`isNotFoundError`). Don't add a per-query `retry` to opt a 4xx out — it's already out; only override
it to *loosen* the policy for a read that genuinely needs it (`usePublicPropertyQuery`'s `retry: false` is
the existing stricter case).

**This is also what keeps token refresh to once per request.** `utils/axios.ts` marks the request
config `_retry` and refreshes on a 401 once, but a React Query retry calls the `queryFn` again with a
*fresh* config where that flag is gone — so a 401 that survives the refresh, if the query layer
retried it, would refresh again on every retry. A 401 is a 4xx, so it is never retried. Keep it that
way: don't add a `retry` that re-runs a 401.

**Gotcha: don't assume a pre-session OTP flow's "send" and "resend" are two distinct backend
endpoints — check the actual routes, per flow.** `password/forgot` + `password/resend`
(`routes/api/identity.php`'s `PasswordResetController`) really are two separate endpoints, each
with its own rate limiter, specifically to bound how many reset emails one pending flow can
trigger — model that pair as two separate `services/*.service.ts` functions and two separate hooks.
**MFA SMS is not the same shape**: there is only one backend route, `/auth/mfa/sms/send`
(`routes/api/identity.php`'s comment: "Serves both the first send and any resend for the same
pending login... the `mfa-sms` limiter... tells them apart itself") — a `/auth/mfa/sms/resend`
route was assumed here for a while (this app briefly called one, tracked in
`hooks/use-auth.ts`'s `useResendMfaSmsMutation`) but it never actually existed on the backend, so
every "resend" click was a live 404 until that was caught and fixed. `useResendMfaSmsMutation`
still exists as its own hook — it just wraps the same `sendMfaSmsRequest`/`AUTH_ENDPOINTS.mfaSmsSend`
call as `useSendMfaSmsMutation` — purely so `app/auth/mfa/page.tsx`'s `hasSentInitialSmsRef` can
still express "this is a resend" at the call site. **The lesson**: before modeling a "send" +
"resend" pair as two endpoints, confirm both routes actually exist (`php artisan route:list` in
`shikaly-backend`, or the route file itself) — don't infer a second endpoint from the OpenAPI spec
or docs alone, since Scramble-generated specs can also drift from what's actually routed.

**Gotcha: `api-1.json`'s documented response schema isn't always what the live backend actually
sends, and different endpoints on the same backend don't necessarily nest the same way — verify
against a real response before trusting a `type: array` schema for a list endpoint, and don't
assume one endpoint's nesting depth (or shape) from another.** `GET /v1/regions`/
`GET /v1/regions/{region}/mmdas` (`services/tenancy.service.ts`) are documented as bare arrays, but
the live backend wraps them in the same `IApiEnvelope` every other authenticated read uses —
trusting the spec literally produced a runtime `"(intermediate value).map is not a function"` in
`app/(dashboard)/layout.tsx`'s Scope selector. `GET /v1/regions` really does put its array straight
at `data`. `GET /v1/regions/{region}/mmdas`, despite its name, does **not** return an Assembly
array at any nesting depth — the live backend returns the parent *Region* resource for that path,
with the Assemblies embedded under a `data.assemblies` field (confirmed via a real response body:
`{ data: { assemblies_count, assemblies: [...] }, recovery_hint: null }`), not `data.data`. An
earlier version of this note assumed it was a Laravel Resource Collection's extra `{ data: [...] }`
wrap one level inside the envelope — that was wrong; it silently produced an empty Assembly list
(no crash, so it went unnoticed) rather than the `.map` crash the first theory would predict, and
showed up as the Scope selector's Assembly dropdown always reading "No assemblies available" even
for a Region with Assemblies. `lib/unwrap-array.ts`'s shared `unwrapArray` helper (used by every
`services/*.service.ts` reading a list endpoint, not just `tenancy.service.ts`) walks `.data` up to
a few levels looking for an array, and also takes an optional `arrayKey`
(`getRegionAssembliesRequest` passes `"assemblies"`) to check for the array embedded under a named
field at each level, before falling back to `[]` (and a console warning, so a real shape mismatch
is loud instead of silently rendering as "zero rows"). `interface/index.ts`'s
`IRegionsResponse`/`IAssembliesResponse` are left as `unknown` rather than enumerating shapes by
hand. If a new endpoint's `type: array` schema turns out to be similarly wrong, verify the real
response body first — don't assume it's another `.data` nesting level; reuse `unwrapArray`'s
`arrayKey` param if the array turns out to be embedded under a named field instead.

**Gotcha: `api-1.json` can also under-document a *resource's own fields*, not just an envelope's
nesting — verify a real response before building a UI around the documented schema's field list.**
`GET /v1/ratepayers` (`services/ratepayers.service.ts`) documents its rows as `PartyResource`:
just `id`, `party_type`, `display_name`, `status`, `created_at`, `updated_at` — no contact point,
balance, zone, or duplicate/verification data, even though `StoreRatepayerRequest` accepts
`identifiers`/`contact_points` on *creation*. The Ratepayers page's original build was written
against a richer reference-design mockup (masked phone with reveal, a Balance column, a
Verification badge with a "duplicate candidate" state, a Zone filter, saved-view presets for most
of those, a fabricated "audit reference" footer note) using entirely invented mock data
(`mock/ratepayers.ts`, since deleted). Once wired to the real endpoint, every column/filter/section
backed by a field the API doesn't return was removed rather than kept against a hardcoded or
fabricated stand-in value — `RatepayerItem`, `ratepayersColumns`, and the ratepayers page's table now only
show what `IParty` actually has (see `interface/ratepayers.interface.ts`'s `IParty` doc comment —
named after the `PartyResource` it wraps, not `IRatepayer`; an earlier version of this table was
written against a since-renamed local type of that name, which is what the `IRatepayer` name in an
older draft of this note referred to), and `RatepayersStatCards` computes its 4 cards from real
counts (total, active/not-active, individuals/organisations) rather than the mockup's "Unverified
identities"/"Duplicate candidates"/"Outstanding balance" figures, which have no backing field at
all. Type/Status filter *options* are derived from the distinct values actually present in a
fetched response, not a hardcoded enum, since the schema documents no fixed set for either field.
If the backend later adds richer fields to this resource (or a future endpoint turns out to return
more than its documented schema says — as happened with `/v1/regions/{region}/mmdas` above), extend
`IParty` and these components then; don't pre-build UI for a field that isn't confirmed to exist in
a real response.

**Gotcha: `services/iam-admin.service.ts`'s 4 list reads (`GET /v1/admin/users`/`roles`/
`permissions`/`role-bindings`) shipped without `unwrapArray`, unlike every other list-returning
service function.** Each just resolved `res.data` — the whole `IApiEnvelope` (`{status, code,
message, data: [...], recovery_hint}`) — instead of the array underneath it, so
`useWorkforceUsersQuery`/`useRolesQuery`/`usePermissionsQuery`/`useRoleBindingsQuery`'s `.data` was
the envelope object, not a row array; any component calling `.map()` on it would have hit the same
`"(intermediate value).map is not a function"` crash `data-fetching.md`'s tenancy gotcha (above)
already documents. Caught before any UI was built against these hooks (`app/(dashboard)/
administration/page.tsx`), fixed by routing all 4 through `unwrapArray`, matching every other
`services/*.service.ts` reading a list endpoint. `api-1.json` documents all 4 as a bare `data: array`
(one envelope level, no embedded-field nesting like `/v1/regions/{region}/mmdas`), which `unwrapArray`
confirms against the real response at runtime rather than assuming.

**`UserResource` (`GET /v1/admin/users`) is thin, and the Role access tab works around each gap rather
than inventing fields.** The spec documents no name, no assignment and no query params for it, yet the
UI needs all three:

- **Search.** The propose-role-binding picker never preloads users: `useWorkforceUserSearchQuery`
  (`hooks/use-iam-admin.ts`) fires only once the debounced term is `SEARCH.MIN_LENGTH` (3)
  characters and the dialog is open, sending `?search=` (email or phone). `search` is a guess at the
  backend's param — it's in `scripts/api-coverage.mjs`'s `SPEC_GAPS` until the spec documents it — so the
  result is *also* filtered client-side (`matchesUserSearch`, phones compared on digits with a local
  leading 0 dropped). A backend that ignores `search` therefore still yields a correct picker, but a
  paginated one would only be searched within its first page: confirm the real param with the backend.
- **Name.** `IWorkforceUser.display_name` is optional and unconfirmed (the name belongs to the linked
  Registry party). Everything that shows a user goes through `workforceUserName`/`workforceUserLabel`
  (`lib/workforce-users.ts`), so the name appears the day the backend sends it and the email stands in
  until then.
- **Assemblies.** Read off the role bindings the page already loads (`assignmentsByUserId`): live
  (not revoked) bindings only, pending ones flagged, a region binding shown as "All in <Region>". A caller
  without role-binding access sees "—", not a guess.

Row actions on the Users table go through `IAdministrationActions`: **Send password reset** calls
the real admin endpoint, `POST /v1/admin/users/{user}/reset-password` (`resetAdminUserPasswordRequest`,
`services/iam-admin.service.ts`) — this resets the password immediately to a server-generated
temporary one, clears every MFA factor, and revokes sessions; it is not the public forgot-password
flow (`hooks/use-auth.ts`'s `useForgotPasswordMutation`, still used by `app/auth/forgot-password/page.tsx`
for a user's own self-service reset). The backend returns the plaintext temporary password once, in
the response (`IAdminPasswordReset.temporary_password`), alongside sending it by email/SMS out of
band — `PasswordResetResultDialog` (`components/tables/columns/iam-users-columns.tsx`) is the only
place it's shown, with copy-to-clipboard, since it can't be retrieved again after that response.
**Send email / SMS** calls `POST /v1/messages` with `mode: "instant"` and an `Idempotency-Key` fixed
for one open dialog. That endpoint has **no sender-ID field** and there is no endpoint listing a
template's versions, so the dialog has no sender-ID or template picker — add them when the backend
does.

**Gotcha: `searchPropertiesRequest` (`GET /v1/properties`) hit the same missing-`unwrapArray` bug
as the IAM reads above** — it resolved the whole envelope, so `PropertiesStatCards` crashed with
`items.filter is not a function` (and the properties page's `.map` would have too). Fixed by routing it
through `unwrapArray<IProperty>`. **The rule**: every new `services/*.service.ts` function backing a
list endpoint returns `unwrapArray<T>(res.data)`, never bare `res.data`; check this whenever you add
one. (`listPropertyLegacyIdentifiersRequest` still returns the raw envelope — no UI consumes it yet,
so wrap it when one does.)

**Gotcha: the "Create property" reference design is far wider than what the backend accepts — same
class of gap as the Ratepayers one above.** `POST /v1/properties` (`StorePropertyRequest`) takes only
`assembly_id`, `classification_id` (a bare UUID — the create form still has no class picker; the
catalogue, `GET /v1/classifications`, now exists and backs the property page's reclassification
picker, so a create-form picker can use it too) and `legacy_identifiers`. There is still no zone or
tariff lookup. The mockup's Class/use, Zone, Interest
type, Taxation category, Owner-occupier relief, GIS boundary, Ratable value, Effective date and Billing
period have no backing field or endpoint, so `app/(dashboard)/properties/new/page.tsx` builds only what
is real: address/plot fields saved as `legacy_identifiers`, and the owner via `POST /v1/ratepayers` →
`POST /v1/properties/{id}/parties` (`role: "owner"`). Its "Utility accounts" section (ECG meter,
GWCL account) is verify-only and never sent — see "External verifications" below. Add the missing sections when the backend ships
the fields/lookups; don't pre-build inert inputs. GIS capture is its own later step
(`POST /v1/properties/{id}/geometries`, needs an existing property id) and belongs on a property
detail view, not this form. **Conventions this form invented** (the spec documents `scheme`/`type` as
free strings, so nothing enforces them — keep them in one place, `lib/property-form.ts`):
`legacy_identifiers` schemes `digital_address`/`street_address`/`plot_number`, party identifier type
`tin`, contact-point types `phone`/`email`, `party_type: "person"`. Confirm against the backend before
relying on any of them for matching/dedupe. "Save as draft" = create + link owner; "Create property" =
the same, then `POST .../submit`.

**Gotcha: there is no `GET /v1/properties/{id}`, and almost nothing per-property is readable.** The
reference design's property detail page (Overview facts like area/frontage/rateable value/balance,
Parties, Valuation versions, Bills and payments, Cases, Documents, Location, Neighbouring parcels) has no
read endpoint or field behind any of it: the only per-property reads are the `GET /v1/properties` list
(each row already embeds `legacy_identifiers`) and the anonymous `GET /v1/public/properties/{reference}`
(`has_posted_obligation`, `currency`). `components/dashboard/property-detail.tsx` therefore finds the
property with `usePropertyByIdQuery` (`GET /v1/properties?id=&per_page=1`) and renders only
identity/status/classification id/legacy identifiers/billing status. If the backend adds a detail read or
the missing sub-resource lists, replace that lookup and add the sections then — don't render them against mock data.

**`password/forgot` and `password/resend` both return a `reset_ticket`** the client should persist
and prefer over the identifier for every later call in that flow (`resend`, `reset`) — it lets the
backend identify the pending reset without the client re-sending the identifier, which matters
because the endpoint's anti-enumeration design never reveals whether the identifier matched an
account in the first place. Store it alongside whatever else that flow already persists (see
`app/auth/forgot-password/page.tsx`'s `StoredForgotPasswordState`) and fall back to the identifier
only when no ticket exists yet.

## Payments (`/payments`, `/payments/[id]`)

Everything here reads a real endpoint and is scoped the same way; keep it that way when adding to it.

- **Scope.** Every tenant-scoped read (`GET /v1/payments`, `/payments/summary`, `/payment-intents`,
  `/reconciliation-exceptions`) sends `assembly_id` from `useAssemblyReadScope()` — see
  `app/(dashboard)/payments/page.tsx`'s doc comment. The by-id reads (`GET /v1/payments/{payment}`, the
  receipt endpoints) carry no scope param: the backend enforces it, so a payment outside the caller's scope
  reads as a 404 and the detail page shows "not found". A 404 is never retried
  (the global policy, "Retry policy" above), so the loading state doesn't wait out a backoff.
- **`/payments` is four tabs** (`?tab=`): Transactions, Payment intents, Verification requests (only
  offered to callers holding `payments.verification-requests.list`; see "Approval queues" below) and
  Reconciliation exceptions (only offered to callers holding a `finance.` permission). The latter two are `ResourceTableProps` built by
  `hooks/use-payments-tables.tsx` (`usePaymentIntentsTable`, `useReconciliationExceptionsTable`) from the
  page's scope, and only fetch while their tab is showing. Their URL keys are distinct per table
  (`intentStatus`, `intentsPage`, `verifyStatus`, `verifyPage`, `exceptionsPage`, …) even where the API
  param name is the same.
- **The summary cards follow the table's Date, Method and search filters, not its Status filter** (the cards
  are the per-status totals). The exceptions list is one `per_page: PAGINATION.MAX_PER_PAGE` (100) read filtered locally: the spec
  documents no `page` param for it, so the table says when there are more than it loaded.
- **`PaymentResource` now carries the whole detail view**, and `IPayment` is generated from it
  (`api:types`, in the `payments` markers). The detail page shows every field: payer and on-behalf-of parties
  (name linking to `/ratepayers/{id}`, with type and contact), initiator, assembly, source/method, provider id
  and reference, the embedded intent, each allocation's obligation (reference, revenue head, bill, property,
  owed before and now), the receipt, and `events` (the provider's webhook log). `lib/payment-detail.ts` builds
  the timeline from `created_at`/`events`/`confirmed_at`/`receipt.issued_at` only. Still not in the resource:
  the settlement trace (MOD-08/09) and provider modelling beyond `{ id, reference }` (parked until GhIPSS).
  The table row (`IPaymentTransaction`) still shows the payer id, since the list carries no extra lookup. The
  old mock detail (`mock/payments.ts`) is gone. The spec types `status` and `channel` as plain
  strings, so `IPaymentTransaction` takes them from `IPayment` rather than a hand-written union;
  `payments-columns.tsx` maps the documented statuses `pending | confirmed | failed` and shows
  anything else as pending ("unmatched" was a mock-only status).
- **Receipts.** "Download receipt" fetches a fresh presigned link per click
  (`useReceiptDownloadMutation`) — the link expires, so it's never cached. "Resend receipt" is
  `POST …/receipt-deliveries` with no body: the spec has no channel or recipient, so the dialog asks for
  neither, and the toast reports the real outcome.
- **Refunds.** `POST /v1/refund-requests` requires a `destination_hash` the spec doesn't explain; the
  provider reference is sent (the only destination the desk has). Confirm with the backend before relying on it.
- **Not built on purpose:** creating and authorising a payment intent from the desk
  (`POST /v1/payment-intents`, `…/authorize`; the hooks exist). Those are payer- and field-initiated flows
  that need an obligation picker; add them with that UI.

## Billing (`/revenue`, `/revenue/assessments`, `/revenue/bills`)

Every page in the Revenue section reads real endpoints, scoped the same way as `/payments`; the reference design
(Overview, Assessment Workspace, Assessment and Bill detail) is wider than what the backend serves, so only what
has a backing field is built. Don't add the rest as inert UI.

**Scope.** Every read sends `readScopeParams(useAssemblyReadScope())` (`lib/authorization.ts`): `assembly_id` for a
selected MMDA (or an assembly-level caller's own), `region_id` for a Region with "All MMDAs" (a region-bound caller's
own Region included), and nothing for "All Regions" — every assembly the caller can see, which the backend clamps to
their binding. `/revenue` and `/executive` pass that `regionId` to `useScopeLabel` too, so the header says "all MMDAs in
Greater Accra". The sub-pages (`/revenue/bills`, `/revenue/assessments`) still send `assembly_id` only. By-id
reads (`GET /v1/bills/{bill}`, `/obligations/{obligation}/explanation`) carry no scope parameter: the backend 404s a
record outside the caller's assembly.

- **The overview (`/revenue`) has no endpoint of its own**, so `useRevenueOverview` builds it from the ones that own
  each figure. *Collected* is `GET /v1/payments/summary` (`collected_minor`, confirmed payments only) for this month,
  for each of the last six months (`lastMonthRanges`) and for this month per `channel` — one read per slice, and
  this month's total is the trend's last read (same params, one cache entry). *Outstanding* is `GET /v1/obligations/summary`
  (`useOutstandingObligationsQuery`): the backend totals posted and partially paid obligations that still owe
  something, and splits out what is past due. Don't page through obligations to sum them client-side.
  *Bills* and *assessments* are counts per status (below). The exceptions table is the reconciliation queue
  (`useReconciliationExceptionsTable`, `finance.` access, as on `/payments`). **Not shown, nothing behind it:** a target
  and target achievement, collections by zone (a payment carries no zone), bill delivery failures (there's no delivery
  log), the arrears-over-90-days split, and the design's Export and Revenue sources buttons. The mock behind them
  (`mock/revenue.ts`, apart from what `/executive` still uses) is gone; don't put invented figures back.
- **The Assessment Workspace is a list of assessments** (`GET /v1/assessments`, filtered and paged by the backend by
  `period` and `status`; the spec documents no date filter) and **Bills is a list of bills** (`GET /v1/bills`, with
  search, issued-date range and `status`). `BillResource` has no ratepayer name, period or due date (those sit on the
  obligation) and no draft/overdue status: its `status` enum is `issued | delivered | settled | cancelled`
  (`BILL_STATUSES`, `bills-columns.tsx`), so the table shows the ratepayer by id (`PartyLink`). There are no
  Total billed / Overdue / Received amount cards — the backend has no amount aggregate. The cards are **counts per
  status**: `useBillStatusCountsQuery` / `useAssessmentStatusCountsQuery` — bills use
  `GET /v1/bills/summary`; assessments still read a one-row page per status and take its
  `total` (the `useRatepayersCountQuery` shape), following the table's own filters but not its Status filter.
- **The assessment page** (`/revenue/assessments/[id]`): there is no `GET /v1/assessments/{id}` and the list can't
  filter by id, so `useAssessmentQuery` reads every assessment in scope (`fetchAllPages`) and picks the one; not in
  scope reads as "not found". It shows what `AssessmentResource` carries (amount, period, version, approver, tariff
  and valuation *ids*, the two as-of dates) plus its revenue source (`GET /v1/revenue-sources/{id}`), and a timeline
  from `created_at`/`updated_at` only (`lib/assessment-detail.ts`) — there is no submit time or approval trail. No
  read returns a tariff's rate or a valuation's value by id, so the design's Tariff, Valuation, Relief, Calculation
  and Snapshot cards aren't built; the page says so in the Tariff card instead. **Its two writes are real:** "Submit for
  approval" (`POST …/submit`) and "Approve and post" (`POST …/approve`), each with the assessment's `version` as
  `expected_version` and an `idempotency_key` that the page keeps across a failed attempt and drops after a success, so
  a retry can't post twice. Approve sends no `payer_party_id`: the spec makes it optional, so the page leaves the
  payer to the backend rather than guessing one. Maker-checker (the preparer can't approve) is the
  backend's rule and comes back as a toast. Not built: "Explain this amount" (needs the obligation, which can't be
  found from the assessment without reading every obligation).
- **The bill page** reads `GET /v1/bills/{bill}` plus `GET /v1/obligations/{obligation}/explanation` for each
  obligation the bill covers (`useObligationExplanationsQuery`, same cache key as the single-record hook). "What
  is owed, and why" is those explanations' assessment lines (`billLines`, `lib/bill-detail.ts`) — the bill itself
  carries only a total. "Download bill" is `GET /v1/bills/{bill}/download` asked for as JSON, fetched per click (the
  link expires, and it 409s `BILL_DOCUMENT_PENDING` while the PDF is still being issued); it is offered once
  `document_id` is set. The spec types that payload as a bare object, so only `download_url` is relied on
  (`IBillDownload`).
- **Not built, no endpoint:** issuing a bill by channel, resend, the delivery log and the SMS/email/print channel
  picker (`POST /v1/messages` is a free-form message, and nothing lists a bill's deliveries). **Recorded decision:**
  the bill page still shows the design's "Issue form" and "Delivery log" cards, but as `UnavailableCard`s that say why
  they're empty — no checkboxes, no Issue/Resend button — so the layout matches the design without an inert form
  (`architecture.md`, "Graceful degradation"). Replace each card with the real thing when the backend adds the
  endpoint. Due date and period come from the obligations' explanations (`billDueAt`, `billPeriod`). Provenance is
  only what timestamps allow (`billTimeline`: issued, then the latest status change).
- **The payer's account** on the bill page is `GET /v1/statements?liable_party_id=…`, read by `useStatementQuery` once the
  bill has loaded, for the bill's `bill_to_party.id`. It is the payer's whole balance across every obligation they still
  owe, not this bill's, so it's labelled "Payer's account". It's a plain read (no `as_of`, so the backend uses now) and,
  unlike `GET /v1/citizen/statements`, it records nothing, so it's cached like any other query. The spec types
  `total_outstanding_minor` as a string; `AccountStatementCard` reads it with `Number(…)`. The `/bills` drawer doesn't show
  it (a separate `BillDetail` in `components/dashboard/drawers/`).
- **The tariff in force** on the bill page is `GET /v1/tariffs/effective`, one read per obligation (`useEffectiveTariffsQueries`,
  params from `billTariffParams`). Each obligation's explanation carries a real `revenue_head.id` and
  `revenue_source.source_class`, so those are the lookup's inputs; an obligation missing either shows "isn't recorded" and
  sends no read. `as_of` is omitted (the backend uses now), so the card says what applies *today*. Compare it with the
  assessment's `tariff_id`: the same id reads "the tariff the assessment used", otherwise "a different tariff applies now".
  The lookup has no scope parameter, same as the other by-id reads.
- **Create draft (`POST /v1/assessments`)** sends the spec's `CreateAssessmentRequest` (`ICreateAssessmentRequest`):
  `revenue_source_id` picked from `GET /v1/revenue-sources` (`assembly_id`, `status: "active"`), a `revenue_head_id` UUID,
  `period`, and optional `quantity` and `tariff_as_of`. There is no source class in the body: the backend takes the tariff's
  class from the revenue source. `idempotency_key` is kept by the page across a failed attempt and dropped after success,
  like approve. Preview (`POST /v1/assessments/preview`) takes the same head and the selected source's `source_class`.
  **Recorded stopgap:** the spec has no revenue-head listing, so the head picker offers only heads that have a revenue
  target for the period (`GET /v1/revenue-targets`). Targets carry the head id but no name, so labels show a short id, and a
  head without a target can't be assessed from this form. Replace the picker's source when the backend adds a
  revenue-heads endpoint.
- **Billing resources embed their references** (`BillResource`, `AssessmentResource`, `ObligationResource` and the
  explanation carry `assembly`, `bill_to_party`, `liable_party`, `revenue_head`, `revenue_source` as objects, and
  `approved_by` as `{ id, display_name }`), not `*_id` strings — the types are develop's, and every billing service
  function returns the record (`unwrapData`) or a page. Show the embedded name (`bill_to_party.display_name`), falling
  back to a short id. `ISubmitAssessmentRequest` and `IApproveAssessmentRequest` send `expected_version` and an
  `idempotency_key`; the earlier spec required both, and the hand-written approve type keeps them optional so the
  billing desk and the assessment page can both call it. **The spec file these were checked against is no longer in
  the repo**, so `api:types` can't re-verify the write payloads: confirm them against the backend.
- **Two Bills screens exist on purpose, for now.** `/bills` is the billing desk (drawers over Bills / Assessments /
  Obligations, create-assessment and billing-run dialogs, `createBillsColumns` / `createAssessmentsColumns`);
  `/revenue/bills` and `/revenue/assessments` are the Revenue section's list-and-detail pages
  (`billsColumns` / `assessmentsColumns`, which link to a page). Both read the same hooks, and both use
  `useBillDownloadMutation` — one bill-download call, which asks for JSON, since without that the endpoint
  redirects to the PDF. Consolidate them once the product picks one.

## Finance desk (`/finance`)

**Scope.** The desk summary (`GET /v1/finance/summary`) and the Settlements tab (`GET /v1/settlements`) send
`readScopeParams({ assemblyId })` — `assembly_id` only for now; region wiring is parked, and the backend already accepts
`region_id`. A settlement belongs to the MMDAs it credited, so a scoped read returns only matched settlements, and
pending ones reach only a national caller on "All MMDAs". The summary says which case applies in `settlements_scoped`:
read that, don't infer it from the header. When it's true, the "Settlements pending" card shows "—" and the tab reads
"Matched settlements" (`financeDeskStats`, `lib/finance-desk.ts`).

**Access.** Settlement reads need `finance.settlements.view` (`FINANCE_PERMISSIONS.viewSettlements`). Without it the
page leaves out the two settlement cards and the tab, never requests `/v1/settlements` (the backend would 403), and a
`?tab=settlements` link falls back to Treasury. The Treasury tab's revenue-target card reads `GET /v1/revenue-targets`
(`revenue.tariffs.view-effective`, `FINANCE_PERMISSIONS.viewRevenueTargets`) and the quarter's `GET /v1/payments/summary`
(`payments.payments.list`, `FINANCE_PERMISSIONS.listPayments`); it shows only when an MMDA is selected and the caller holds
both, and neither read goes out otherwise (a settlement officer holds neither).

## Citizen account statements (`/reports/statements`)

An officer generates a citizen's statement at the counter: find the property by reference
(`usePropertiesPageQuery({ query })`, exact public-reference match else the single legacy-identifier
match — `findPropertyByReference`, `lib/citizen-statements.ts`), send its **owner** a one-time code
(`POST /v1/citizen/verification-challenges` with `property_reference`, the embedded `owner.id` as
`party_id`, `method` `sms`/`email` and the contact the citizen gives), confirm the code the citizen reads
back (`…/{challenge}/confirm`), then read the statement and download its certified PDF. The page is
linked from the Reports catalogue header.

- **The statement's challenge is the MOD-12 OTP one, not NIA.** `POST /v1/citizens/verification-challenges`
  (plural, Identity) is the Ghana Card + face-liveness check; it returns no id the statement endpoints
  accept. Don't wire it into this flow.
- **These endpoints are public** (`security: []`, throttled 20–30/min, no permission). The bearer the
  dashboard attaches is ignored; a verified challenge id is the only credential, so the flow keeps it in
  page state — never the URL (`architecture.md`'s nuqs rule doesn't apply to it).
- **`GET /v1/citizen/statements` is a write in disguise**: every call records a new `StatementRequest`
  and queues another PDF. `useCitizenStatementsQuery` therefore never refetches on its own (`retry: false`,
  `staleTime: Infinity`, no focus/reconnect refetch); "Generate again" is an explicit `refetch()`.
  `obligations` is typed `{}[]` in the spec — `ICitizenStatementObligation` is `GetCitizenStatements`'
  mapping of Billing's `ObligationSummary`.
- **Download** (`GET …/statements/{statementRequest}/download`) needs the *same* verified challenge (404
  otherwise), redirects to the PDF unless asked for JSON (`Accept: application/json`, like the bill and
  receipt downloads), and answers 409 `STATEMENT_DOCUMENT_PENDING` while the PDF is being issued (the
  statement shows `statement_status: "preparing"` until then). Fetched per click, opened at once; each
  step's failure copy is `describeCitizenStatementError`.
- **Only the owner can be verified here**: `PropertyResource` embeds only `owner`, though the backend
  accepts any live party role. A property with no owner shows a notice, not the send-code step.

## Cases, objections and enforcement (`/enforcement`)

- **Notice download** (`GET /v1/notices/{notice}/download`) follows the same shape as the bill,
  receipt and citizen-statement downloads: it redirects to the PDF unless asked for JSON
  (`Accept: application/json`, a `JSON_ONLY` header const in `services/cases.service.ts`), and the
  spec types the 200 body as a bare `object` with no fields — `INoticeDownload.download_url` is the
  controller's actual field, not `url`. Missing the header meant `downloadNoticeRequest` silently
  followed the redirect and returned the PDF bytes instead of a link, so `handleDownloadNotice`'s
  `res.url` was always `undefined` and the button did nothing (no error, since the "if there's a
  url" check just skipped silently) even though the network tab showed the real link on the
  redirect's `Location` header. Also unwrap the envelope with `unwrapData` like the other
  single-resource reads — don't assume the bare `{ field: ... }` shape the spec's `type: object`
  suggests.

## Integrations (`/integrations`)

**The backend documents no integration-health endpoint** — nothing reports a provider's status, latency,
callback success, last success or credential expiry, and there is no list of connected systems or failed
callbacks. The page's original build was a mock (`AT Money`/`Ghana Card check`/… rows, "8 of 10 healthy",
a "Failed callbacks" table, a callback-success chart, "Credentials expiring") against a reference design;
once wired, everything without a backing field was removed rather than kept against a hardcoded stand-in
(same call as the Ratepayers page above). Don't put mock rows back, and don't add page-level helper or
section files under `app/` (route files only, `architecture.md`).

What it shows instead, all scoped by `useAssemblyReadScope()` like `/payments`:

- **Stat cards** from one `GET /v1/payments/summary` (all dates): confirmed, success rate (confirmed ÷
  (confirmed + failed), `paymentSuccessRate` in `lib/utils.ts`), failed, pending with provider.
- **One `ResourceTable`** of `GET /v1/reconciliation-exceptions` (the same read, columns and Resolve action
  as `/payments`' exceptions tab), with `CountTabs` at the top of the page: All / Open / Retrying / Needs a
  developer / Resolved, held in the URL as `?tab=`. The spec types an exception's `status` as a free string,
  so the tabs group by pattern (`resolved|closed`, `retry`, `developer|engineer`; anything else is Open) and
  counts come from the rows read. Retrying and Needs a developer stay at 0 until the backend sends such a
  status. The table needs `finance.` access; a caller without it gets a notice, not a failing request.

**Scope.** A selected MMDA goes out as `assembly_id`, as on `/payments`. A Region with "All MMDAs" has no
parameter to send (neither endpoint takes a region), so the page reads that Region's assemblies
(`useRegionAssembliesQuery`), filters the exceptions by `assembly_id`, and adds up one
`GET /v1/payments/summary` per assembly (`usePaymentsSummaryForAssemblies`) — correct but one request per
assembly; ask the backend for a `region_id` filter or aggregate. Nothing is fetched until the Region's
assemblies have loaded.

Webhook ingestion (`POST /v1/webhooks/payments/{provider}`) is provider-facing and not for this app. When the
backend adds a health/credentials endpoint, add its columns and cards then.

## External verifications (GRA TIN, ECG, GWCL)

`POST /v1/verifications/tin|ecg|gwcl` (`services/verifications.service.ts`, one mutation hook each in
`hooks/use-verifications.ts`, types in `interface/verifications.interface.ts` — `api:types` owns the
request bodies via the `registry.verifications` row in `RESOURCE_GROUPS`; the 200 bodies are inline in
the spec, so the result types are hand-written). What the backend guarantees, and the UI relies on:

- **A 200 is always a match.** A number the provider doesn't know comes back as a **422**
  (`TIN_/ECG_/GWCL_VERIFICATION_FAILED`, with a `field_errors` entry), a provider outage as a **503**,
  and a burst over 60 a minute as a 429. There is no "matched names" field: the result carries the
  register's name (`taxpayer_name` / `customer_name`), and `namesMatch` (`lib/verifications.ts`)
  compares it with the name on the form (word order and a missing middle name don't count).
- **Advisory, never a gate.** Nothing in `StoreRatepayerRequest`/`StorePropertyRequest` needs a
  check, so a Verify button never disables submit and a failed check never stops a save. Outcomes are
  `lib/verifications.ts`'s `verificationFromResult`/`verificationFromError` (distinct copy for no
  response, 503, 422, 429 and other 5xx) and render through `VerificationCheck`
  (`components/forms/verification-check.tsx`), which drops an outcome once the field holds a
  different number. Pages run the check (`runVerification`, which resolves instead of throwing) and
  pass `onVerify` down; forms keep the outcome in local state.
- **Where they are.** The ratepayer dialog verifies its TIN (`/ratepayers`); the create-property
  drawer verifies the owner TIN plus an ECG meter number and a GWCL account number
  (`usePropertiesActions().verify`). **The utility numbers aren't saved**: the registry has no field
  for them, and parking them in `legacy_identifiers` would hit that table's unique
  `(assembly, scheme, value)` index for premises that share a meter. Send them once the backend
  stores them.
- Only `auth:sanctum` guards these routes (no permission), so every desk that can open the forms can
  verify. The Ghana Card verification-challenge hooks (`hooks/use-citizen.ts`) exist but aren't wired
  into either form yet; reuse them there rather than adding another.

## Communications (`/communications`)

**Mock-backed on purpose, with real tenancy.** The backend has no bulk-messaging endpoint yet —
`POST /v1/messages` sends one message to one party, and communication plans have no list — so the
history, templates and recipient estimates are sample data (`mock/communications.ts`) and "sending"
only adds a row to the page's own state. Everything that decides *whom a caller may reach* is
already real: `useCallerScope()` sets the tier (wording, history), `useAuthorities()` the reach, and the
composer's pickers are the header's `useRegionsQuery({ with_assemblies: true })` plus
`useAssembliesQuery`, filtered to the caller's assignments, plus
`useRolesQuery` for workforce roles (open list, fetched only while the composer is open).

- **Reach follows the caller's assignments, not just their tier** (`resolveCommunicationAudience`,
  `lib/communications.ts`, unit-tested). It reads **every** `IAuthority`, not `resolveCallerScope`'s
  single broadest one: a national authority reaches every Region and Assembly; otherwise the reach is
  the Assemblies of each assigned Region plus each directly assigned Assembly (so a user bound to two
  Assemblies in different Regions gets exactly those two). The picker only offers "Selected regions"
  when more than one Region is assigned, and a caller with a single Assembly gets a locked field, not
  a picker. Authorities that name nothing reach nothing (fails closed). The backend must still
  enforce this when the real endpoint lands; the UI bound is defence in depth.
- **History is narrowed by sender tier** (`visibleCommunications`): each tier sees its own sends and
  the tiers below it.
- **The demo history is placed on real tenancy and follows the header Scope.** `mock/communications.ts`
  holds *seeds* with no Region/Assembly; `placeDemoCommunications` puts national seeds nationwide,
  region seeds on the caller's Regions and assembly seeds on their Assemblies, so every row carries a
  real `target` (`{ regionIds, assemblyIds }`, both empty = nationwide) and a real reach label.
  `communicationsInScope` then filters by the header's pick (`useAssemblyReadScope`): a Region shows
  nationwide sends, that Region's and its Assemblies'; an MMDA shows nationwide, its Region's and its
  own. The stat cards and tabs count what's left. Don't hardcode Region/Assembly names in the seeds —
  they'd never match a live tenancy.
- **The composer follows the header too** (`narrowAudience`): a picked Region leaves its Assemblies, a
  picked MMDA only it (and the reach locks), never wider than the caller's assignments. A new message's
  `target` comes from `communicationTarget` — nationwide only when a national caller has nothing
  picked in the header.
- **Row click opens the message overview** (`?message=<id>`, `CommunicationDetailDrawer`): delivery
  split, by network (`communicationNetworkBreakdown`, sample shares per Ghanaian network plus email),
  by assembly (`communicationAssemblyBreakdown`, top five plus "other"), the text and a timeline
  (`communicationTimeline`). All of it is derived sample data; replace each with the backend's delivery
  reports when they exist. There is no on-page "sample data" banner (product decision).
- **Payment reminders never go to workforce users** — the composer drops that recipient group for the
  reminder type.
- A non-national sender is only offered roles whose `IRole.scope` isn't `national`.

The UI types are hand-written in `interface/communications.interface.ts` (a recorded deviation from
`naming.md`'s "no interface file before its first service": there's no endpoint to type yet, and the
mock, the columns and the components all need one shape). **When the backend ships the endpoints:**
add `services/`/`hooks/` for them, generate their types into that file with `// <api:types>`
markers, replace the mock reads and the simulated send in `app/(dashboard)/communications/page.tsx`,
then remove the page from `MOCK_BACKED_PAGES` and delete `mock/communications.ts`. Keep the reach
rules and the history columns; swap the sample reach estimate for a backend count.

## Collections breakdown (`/executive`)

**Live, one level below the Scope.** `GET /v1/reports/collections-breakdown` (`useCollectionsBreakdownQuery`,
params from `breakdownParams`, `lib/collections-breakdown.ts`) returns, year to date, what each place collected
(payments confirmed), what fell due, and the ratio: by region nationally, by MMDA for a Region, by zone for an MMDA.
`CollectionsBreakdownCard` (`components/dashboard/cards/collections-breakdown-card.tsx`) draws it and the
"Top contributing" bar chart (`ChartBarLabelCustom`) ranks the same rows — one read for both. Clicking a region or
MMDA calls the page's `onSelect`, which moves the header Scope (`setRegion` / `setDistrict`); zones don't drill.
`rate` can exceed 100% (arrears paid on older bills): shading caps at 100%, labels show the real figure.
**Recorded decision (superseded):** `/executive` used to show a mock choropleth here and had its "Revenue by zone" and
"Target achievement" cards removed because they only worked for one MMDA; this card replaces the mock, so don't add
those two back. Nothing on `/executive` imports `@/mock` any more.

**Maps.** Nationally the card shades this app's static region shapes (below). For a Region's MMDAs and an MMDA's
zones it draws each row's `geometry` — the GIS outline the backend attaches (an MMDA's imported `assembly_boundary`
or COD-AB admin-2 district, a zone's `boundary_version_id`) — projected by `outlineMap` (`lib/outline-map.ts`), one
hue shaded by the metric. A row without an outline is listed but not drawn; when no row has one, an MMDA breakdown
falls back to the region crop below.

**The region crop follows the header's Scope.** The page passes `useSelectedRegion()`'s `.name` as
`CollectionsBreakdownCard`'s `regionName`. The card resolves that name to a map shape itself
(`findGhanaRegionByName`, `lib/ghana-regions-map.ts`) rather than taking the map's own `code` —
tenancy's `IRegion.code`/`region_code` (Ghana's official abbreviation, "GAR" for Greater Accra) and
this map's `code` (simplemaps' own scheme, "GHAA") are two different coding schemes for the same
regions, so region **name** is the one reliable match key between real tenancy data and this static
map data; the live backend also seeds names with a trailing "Region" ("Bono East Region") that this
map's own names don't carry, so the match normalizes that suffix away on both sides
(`normalizeRegionName`) rather than comparing raw strings. A `highlightedRegionName` that resolves to
a shape renders *only that one region's `<path>`* (not the whole `GHANA_REGION_SHAPES` list clipped
by a smaller viewport — that was tried first and reverted: neighboring regions still bled in at the
crop's edges, reported as unwanted), with the `<svg>`'s `viewBox` set to `ghanaRegionViewBox(shape)`
(a tight, 12%-padded crop of just that region's own bounding box, in its own natural aspect ratio —
see that function's doc comment for why forcing every region's *crop* into `GHANA_MAP_VIEW_BOX`'s own
aspect ratio was tried and reverted: most regions are noticeably wider than tall while the country
crop is tall, so matching it meant real empty map-space baked into the crop itself, reported back as
"the space is very bad") — so the map shows one region standing alone on a blank background, not the
whole country. One that matches nothing (undefined, a typo, a name the map doesn't have) falls back
to the whole-country view (every region, hover-to-highlight, `GHANA_MAP_VIEW_BOX`), never a crash or
an empty map.

**A consistent card height across every region is instead a fixed, responsive `aspect-square`
*container* around the `<svg>`, not anything baked into the viewBox.** `CollectionsBreakdownCard`
wraps it in `<div className="mx-auto aspect-square w-full">` — height derives from width via CSS
(`aspect-square`), so it stays responsive rather than a hardcoded pixel value, and every region (plus
the whole-country view) renders at the same height for a given card width. `ghanaRegionViewBox`'s
tight, undistorted crop is what makes this cheap: `preserveAspectRatio`'s default ("xMidYMid meet")
letterboxes that crop to fit the square, so only the (usually small) margin between one region's own
aspect ratio and square shows as empty space — North East (2.65, the widest) shows the most, but
nowhere near the "wall of dead space" that resulted from distorting the crop itself to chase the same
goal. Don't reintroduce a fixed pixel height (not responsive) or go back to forcing
`GHANA_MAP_VIEW_BOX`'s own tall aspect ratio (the dead-space bug) if this ever needs revisiting.

The region shapes themselves (`lib/ghana-regions-map.ts` + `.json`) are static geographic reference
data, not mock — SVG paths for Ghana's 16 post-2019 regions, sourced from the free admin1 boundary
data simplemaps.com/country/gh serves its own embedded preview map from. Regenerate only if Ghana's
region boundaries change; nothing about it depends on backend data.

## Profile (`/profile`) and workforce user admin

Self-service lives under `/v1/me/*` (`IDENTITY_ENDPOINTS` for profile, password, sessions and
recovery codes; `ACCOUNT_SECURITY_ENDPOINTS` for the factor writes), with its reads and writes in
`hooks/use-account-security.ts` and the page's writes bundled in `useProfileActions`. The types are
hand-written from the backend's contract until its spec publishes the routes.

- **One read feeds the header and the page.** `useMyProfileQuery` (`queryKeys.accountSecurity.profile`)
  is called by `app/(dashboard)/layout.tsx` for the header's name and by `/profile`, so they share one
  request. It also carries the MFA factor summary, so **every factor write invalidates
  `queryKeys.accountSecurity.all`**, not just its own list.
- **A user edits only their display name.** Email (the login id) and phone (the SMS number) change
  only through the admin edit; the profile says so instead of offering inputs.
- **Error codes, not statuses.** A wrong current password is 422 `CURRENT_PASSWORD_INVALID` and lands on
  the form's `current_password` field; removing the last factor while a role requires MFA is 422
  `MFA_FACTOR_REQUIRED`, shown as the backend's message. Match them with `getErrorCode` against
  `API_ERROR_CODES` (`lib/constants.ts`).
- **Recovery codes are shown once.** Confirming the authenticator app or regenerating
  (`POST /v1/me/mfa/recovery-codes`, needs the password) returns them; the page holds them in state for
  `RecoveryCodesDialog` (copy / download) and drops them on close. Nothing re-reads them.
- **Admin user writes** (`hooks/use-iam-admin.ts`, via `useAdministrationActions`) invalidate
  `queryKeys.iamAdmin.users`; the full record (`userDetail(id)`) sits under it, so the open drawer
  refetches too. A phone change doesn't move the SMS factor: the edit dialog warns, the toast repeats
  it when the PATCH response says `sms_factor_unchanged` (that field is only on the PATCH response),
  and Reset MFA is the fix — it re-enrols SMS on the current number and clears TOTP and passkeys.

## Passkeys (`lib/webauthn.ts`)

Every passkey ceremony goes through `lib/webauthn.ts`, a thin wrapper over `@simplewebauthn/browser`
(not the backend package's `@laravel/passkeys` client, which hardcodes session-cookie routes this
app doesn't use). The backend hands out WebAuthn options as JSON in the envelope's `data` (a bare
options object; a `{ publicKey }` wrapper is also accepted) and verifies the browser's JSON result:

- **Add a passkey** (`/profile`): `POST /v1/me/passkeys/options` → `registerPasskey(options)` →
  `POST /v1/me/passkeys` `{ name, credential }`.
- **Sign-in second step** (`/auth/mfa`, after the password): `POST /v1/auth/mfa/passkey-options`
  `{ mfa_ticket }` → `authenticateWithPasskey(options)` → `POST /v1/auth/mfa/challenge` with
  `factor: "passkey"`, `code: null` and the assertion as `credential`. It's offered only when the login
  response's `available_factors` include `passkey` — next to the code factor, or alone when it's the
  only one. Passwordless sign-in is out of scope: the password step always comes first.

Both throw a `PasskeyError` whose `message` is safe to show: a cancelled or timed-out prompt
(`NotAllowedError`, which is also what a device with no passkey for the site reports), an unsupported
browser, an authenticator that already holds one. Don't show the raw `DOMException`. The e2e specs
drive the real library with a CDP virtual authenticator (`WebAuthn.addVirtualAuthenticator`, plus
`WebAuthn.addCredential` for sign-in), so keep new passkey flows testable that way rather than mocking
the helper.

## Paginated lists

Most list endpoints are Laravel paginators: `data` holds `{ data: [...], links, meta }`, the default
page is 15 rows, and `per_page` is capped (usually 100). A list read that sends no `per_page` gets
the first 15 rows and nothing tells the UI there were more — which is how several tables here used
to filter only their first page. Pick one of two shapes for every list read:

- **A server-filtered page**, for a table: return `unwrapPage<T>(res.data)` (`{ items, total,
  pageCount }`, `lib/unwrap-array.ts`), key it with a `page` query key, and drive it from
  `useTableUrlState`'s `param` fields with `server: true` (`.ai/rules/architecture.md`). The table
  passes `total` as `rowCount`. The ratepayers, properties and payments pages work this way.
- **Every page, flattened**, when a view needs the whole set — a lookup by id where there's no show
  endpoint, a filter the backend doesn't offer, a total the backend doesn't aggregate: wrap the page
  read in `fetchAllPages` at `per_page: PAGINATION.MAX_PER_PAGE` (100). `useRatepayersQuery` (the detail
  page and the link-ratepayer picker) and the field workforce list do this. It's correct but not
  scalable, so ask the backend for the missing filter/aggregate/show endpoint when you reach for it.

**A picker that searches the backend as you type** (the "Link ratepayer" dialog) is a third shape:
one server-filtered page (`per_page` ~20, not `fetchAllPages`), fed by a search box whose value goes
through `useDebounce` (`hooks/use-debounce.ts`, 400ms there) and is only queried once the trimmed term
reaches a minimum length (`SEARCH.MIN_LENGTH`, 3). Gate `enabled` on *both* the live and the debounced term — the
debounced one lags a reset by a full delay, so it alone would fire one request for the old term after
a clear. The page owns the query and passes the dialog the term and results; the dialog stays pure and shows a "type
at least N characters" / "Searching…" / "No match" hint. Keep the chosen row in state as the whole
object, since the next search replaces the option list.

Counts come from the backend where it can filter: a one-row page (`per_page: 1`) per filter,
reading `total` (`useRatepayersCountQuery`). **Don't spend a request on a count another query on the
page already carries.** The Ratepayers stat cards take the unfiltered total from the table's own first
page (`useRatepayersPageQuery({ page: 1, per_page: PAGINATION.DEFAULT_PAGE_SIZE })` — identical params, so one
cache entry and one request) and derive Organisations as total − Individuals, since `party_type` is
only person/organisation. That took the page from 5 `/ratepayers` requests on load to 3 (page, Active,
Individuals); going lower needs a backend aggregate. If `party_type` ever gains a third value, count
Organisations directly again. Keep the table's page size and that constant in sync.

**Type new endpoints from the spec, not by hand.** `npm run api:types` writes the spec's types into
each `interface/<group>.interface.ts` that has a `// <api:types>` … `// </api:types>` region (same
`API_JSON_PATH` / `--spec` lookup as `api:coverage`; `--check` exits 1 when a region is stale).
They follow `naming.md`: `IRevenueSource` for `RevenueSourceResource`,
`IRegisterRevenueSourceRequest` for a request body, `IListBillsParams` for an operation's query
params (with `page?` added wherever `per_page` is documented), `T…` for a schema that isn't an
object. Which group owns a type comes from its operations' operationIds (`RESOURCE_GROUPS` /
`MODULE_GROUPS` in `scripts/api-types.mjs`), matching `services/`.

- `// <api:types>` fills the region with every type the group owns that the file doesn't already
  declare by hand — `revenue-sources` and `property-enumerations` work this way.
- `// <api:types IBill IObligation …>` fills it with just those names (plus the same-group types they
  use) — for a group whose older types are still hand-written (`billing`, `payments`).
- Hand-written types outside the markers are what the spec can't express: envelopes, UI row types,
  a param read outside a FormRequest — say so in a doc comment.

A new backend module needs no setup: `api:types` creates its `<group>.interface.ts` (with a bare
region) and adds it to the barrel. A required param in the spec (`assembly_id` on most registry
reads) is then a type error when it's missing. To move an older hand-written type over (`IAssessment`, `IPayment`…): check it against a
real response, delete it, and add its name to the markers (or switch them to the bare form). A
region that uses a type another group owns imports it from that group's `.interface.ts`, so that
file needs markers covering it too — `api:types` says which. Regenerate after pulling a backend
spec change, in the same commit as any fixes it forces.

**Check the calls against the backend spec with `npm run api:coverage`** after pulling a backend
change — it flags a call to an endpoint the backend doesn't have and a query param it doesn't
document (how `limit` vs `per_page` and `date` vs `date_from`/`date_to` were caught), and lists the
backend operations nothing calls yet. How it works, and its `NOT_FOR_WEB` / `SPEC_GAPS` lists, are
in `tooling.md`. It can't see a missing `per_page` or a response-shape mismatch — the gotchas below
still apply.

## Approval queues (maker-checker desks)

Classifications and their rules (`/administration`), property reclassifications (the property
page), USSD phone-link requests (`/ratepayers`) and payment verification requests (`/payments`)
share one shape; follow it for the next queue.

- **Idempotency.** Every decision and create sends a key from `createAttemptKeys`
  (`lib/idempotency.ts`), held in the route action hook (`useState(() => createAttemptKeys())`, not a
  ref read in render). An attempt is the action plus its payload: a retry after a failure reuses the
  key, an edited payload (another rejection reason) gets a new one — the backend refuses a key
  replayed with a different body — and `settle` drops it after a success. `POST /v1/classifications`
  takes the key as an `Idempotency-Key` header; the rest take `idempotency_key` in the body.
- **Versions.** Every decision sends the row's `version` as `expected_version`; a property
  reclassification's approve also sends the property's current `version` as
  `expected_property_version`. Decision mutations invalidate on **settle**, not success: a 409 means
  someone else decided the row first, so the queue refetches either way.
- **Scope.** Phone-link and payment-verification lists *require* `assembly_id`, so their tab shows a
  "Pick an MMDA" state for "All MMDAs" instead of a request; decisions send the row's own
  `assembly_id`. Reclassification calls use the property's own `assembly_id` (always one Assembly).
  The classification catalogue follows the header's MMDA when one is picked (national classes plus
  that MMDA's); rules are national.
- **Queues open on pending.** Phone links and verifications default to pending on the backend, and
  the page sends the status anyway; classification rules have no backend default, so the page sends
  `decision_status` itself (the URL field has no `param`, which would drop the default).
- **UI.** `DecisionActions` (`components/tables/columns/decision-actions.tsx`) is the Approve / Reject
  pair (confirm + `ReasonDialog`, per-row pending state); a confirm that needs input (payment
  verification's provider reference) passes its own `approveSlot`.
- **Not possible yet:** a cross-property "pending reclassifications" queue — the only list is
  per property (`GET /v1/properties/{property}/reclassifications`). Ask the backend for an index
  endpoint before building one.

## Query keys

`lib/query-keys.ts` is the single source of truth for TanStack Query cache keys — hierarchical
(`queryKeys.<feature>.<operation>(params)`), following the standard factory shape a feature's
namespace takes once it has one:

```ts
all: [<feature>] as const,
lists: () => [...all, "list"] as const,
list: (params) => [...lists(), params] as const,
details: () => [...all, "detail"] as const,
detail: (id) => [...details(), id] as const,
```

Add a feature's namespace in the **same PR** that adds its first `useQuery` for it — don't
pre-populate one for a read that doesn't exist yet. See `state-and-storage.md` for how these keys
get used for caching and invalidation.

Every argument that can change a response belongs in the key. Pass the complete request-params
object to the key factory; do not key a field list by only `assembly_id` while omitting its
`status`, `page`, `per_page`, or other filters. Detail variants also live in the factory (for
example `queryKeys.payments.receipt(id)`), never as an inline array in a hook.

## Shared data-layer helpers

- A list service returns a domain array through `unwrapArray<T>`, or a server-paginated result
  through `unwrapPage<T>`. A single-resource service returns the domain record through
  `unwrapData<T>`. Components and action hooks must not unwrap the same response again or add
  `Array.isArray` guards around a service whose return type is already `T[]`.
- Field reads and writes live in `hooks/use-field.ts`; tenancy/zone reads and writes live in
  `hooks/use-tenancy.ts`. Import from those modules directly; there is no re-export shim.
- Use `useInvalidate(queryKey)` for the standard mutation `onSuccess` invalidation instead of
  repeating `useQueryClient()` boilerplate. Use a direct query client only when a mutation needs
  multiple, conditional, or exact cache operations.
- Route action hooks use `runWithToast(mutation, variables, { success, error })` for the standard
  mutate/success/error/boolean flow. Multi-step transactions may keep their explicit control flow
  because they need to report which step failed.
- Registry pages derive their effective Assembly filter with `useAssemblyReadScope()`. That hook
  is the React boundary around `resolveAssemblyReadScope`; pages must not repeat caller-scope and
  selected-scope branching by hand.

GIS is intentionally excluded from the current redundancy refactor. Do not edit GIS components
or migrate their call sites as part of a non-GIS data-layer cleanup.

## Intelligence (`/intelligence`, Copilot, Revenue Map layer)

MOD-14's types are hand-written in `interface/intelligence.interface.ts` from the demo API contract
until the backend spec publishes the routes (then move them into an `// <api:types>` region). Every
read needs one `assembly_id` — the page shows "Pick an MMDA" for "All MMDAs" rather than sending an
unscoped read. An alert review (`PATCH /v1/intelligence/alerts/{id}`) sends a fresh
`Idempotency-Key` per click plus the row's `version` as `expected_version`; a 409 (`STALE_VERSION`)
means someone else reviewed it first, so the hook invalidates the alerts on settle (success or
failure) and the page says so instead of a generic error. A run invalidates `queryKeys.intelligence.all`.
Pure display helpers (money ranges, deviation, severity colours, answer parsing, chart shaping,
zone bounds) live in `lib/intelligence.ts`, imported by path.

## Realtime (Laravel Reverb)

`lib/realtime.ts` owns one Echo client (Pusher protocol, `laravel-echo` + `pusher-js`, the only socket deps). It is
not exported from the `lib` barrel (it pulls the socket libraries in); import it by path from hooks only. The pure,
unit-tested logic (channel names, payload parsing, toast and cache mapping, the poll-or-not decision) is in
`lib/notifications.ts` and does go through the barrel.

- **Auth** is the standard private-channel call `POST /v1/broadcasting/auth` (`socket_id`, `channel_name`, bearer
  token) made by pusher-js itself, not through `Axios`. The client is rebuilt when the access token changes and torn
  down on sign-out (`connectRealtime(null)`). An empty `NEXT_PUBLIC_REVERB_APP_KEY` leaves it disabled and every
  poll running.
- **One mount point:** `RealtimeProvider` (root layout) calls `useRealtime`, which subscribes to
  `private-user.{id}`, `private-business.{id}` and, when a branch is resolved, `private-business.{id}.branch.{id}`.
  `.notification.created` shows a sonner toast (title and body only, never ids), bumps the unread count and
  invalidates `queryKeys.notifications.all`; repeated ids are ignored because the same notification can arrive on
  more than one channel.
- **Polling is the fallback:** `useUnreadNotificationsCountQuery` polls every 30 s only while
  `useRealtimeStatus()` is not `connected`.
- **Other subscriptions** read the client from `useRealtimeSnapshot()` and leave their channel on cleanup, e.g.
  `usePaymentUpdates(deviceId, handler)` for `.payment.updated` on `private-device.{id}`.
- **Bell on the till:** `SellTopBar` receives the feed as props from the POS page, which enables
  `useNotificationFeed` only once the till gates have opened, so nothing renders or fetches before them.

## Audit log, compliance status and notification preferences

- **The audit log is a page, not a list.** `listAuditLogsRequest` returns `unwrapPage` (rows plus `total` and
  `pageCount`); dropping `meta` the way `unwrapArray` does breaks pagination. Filters (`category`, `from_date`,
  `to_date`, `page`, `per_page`) are built by `buildAuditFilterParams` (`lib/audit.ts`). The log shows the backend's
  readable fields (`summary`, `actor_name`, `target_label`); the helpers fall back to humanised action and role,
  never to ids, and `buildAuditDiff` hides id-like keys and uuid values.
- **The compliance API keeps its own status enum.** `normalizeComplianceStatus` (`lib/compliance-status.ts`) maps
  `verified`/`in_review`/`rejected` to `approved`/`under_review`/`needs_changes`, for the record's `status` and every
  `timeline` event. Add new backend statuses there, not in components. There are no directors anywhere (web or
  backend); components show human wording only, never enum values or ids.
- **Notification preference rows come from the API** (`label`, `description`, `allowed_channels`, `default_channels`,
  `channels`, optional `options`). `buildPreferenceRows` shows only allowed channels, marks SMS and email as opt-in
  when they are not a default, and falls back to all channels against a backend that doesn't send the new fields.
  A minimum-amount control appears only for rows whose `options` carries `min_amount_minor`. The SMS meter reads
  `GET /v1/notifications/usage` through `summarizeSmsUsage`; saves go through the existing update mutation.

## Related

- `architecture.md` — directory layout, why `hooks`/`lib`/`services` stay flat.
- `state-and-storage.md` — caching, invalidation, and where a mutation's result ends up after it
  resolves.
