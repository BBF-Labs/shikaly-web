# State and Storage

Three different kinds of state exist in this app, and each has exactly one tool. Don't blur them —
putting server data in Zustand, or persisting client state that doesn't need to survive a reload,
each throws away what the right tool already solves for free.

## Client/UI state → Zustand

State the UI owns directly — not fetched, not cached, just read and written (auth tokens, an
in-progress MFA ticket, a toggle). Why Zustand over Context or Redux: no Provider tree to wrap
around the app (Context re-renders every consumer on every change unless carefully split; a
Provider is also awkward to place correctly in the Next.js App Router's server/client component
split), and selector-based subscriptions (`useAuthStore((state) => state.x)`) mean a component only
re-renders when the slice it actually reads changes, not on every store update.

**Never write to a Zustand store during render — only from an effect or an event handler, even
when the write is conditional on a changed value.** React's "adjust state while rendering" pattern
(recompute a `prevX` local via `useState`, compare it to the current value, and call the setter
inline in the render body if it changed — `app/(dashboard)/layout.tsx`'s `prevSidebarPathname` is
the reference example) is only safe for a component's **own** local `useState` setter, because
React specifically recognizes that case and just re-renders the same component again before
painting. `hooks/use-scope-selector.ts` used to apply the identical trick to `setRegion`/
`setDistrict` (writes into `lib/scope-store.ts`, an external Zustand store) to auto-pick the first
Region/Assembly once a query resolved — calling an external store's setter synchronously during
render notifies every subscriber immediately (via `useSyncExternalStore`), including the very same
`DashboardLayout` render that's already in progress (it also reads `region`/`district` off that
store), and React has no way to recognize that as "the same component updating itself" the way it
does for local `useState` — the result was a real runtime error, "Cannot update a component
(`DashboardLayout`) while rendering a different component (`DashboardLayout`)". Fixed by moving
both auto-select checks into `useEffect`s keyed on the query data (plus the current
`region`/`district` and the setter, for the lint-correct dependency list) — an effect runs after
commit, in its own phase, so writing to an external store there never conflicts with an
in-progress render the way doing it inline does.

**SSR-safe initialization**: a store's initial state should be computed synchronously at
store-creation time — inline in the `create<T>((set) => ({ ...readInitialState(), ... }))` call —
rather than starting empty and patching itself in from a `useEffect`. A component's very first
render can read the store before any effect has run; if the store started empty, that render could
act on "no session" (e.g. redirect away) before the correction ever landed. Computing it up front
removes that window entirely.

## Server state → TanStack Query

Anything that originates from the backend and can go stale belongs in a `useQuery`/`useMutation`,
never duplicated into Zustand. This is a standard React data-fetching split, not specific to this
app: a state library like Zustand has no concept of "this data might be out of date" or "two
components asked for the same thing at once" — TanStack Query solves both, once, for every query,
instead of every feature reimplementing loading/error/staleness/deduplication by hand.

- **Caching**: two components calling `useQuery` with an identical query key share one cached
  result and one in-flight request — the second caller doesn't trigger a second network call.
  `staleTime` controls how long that cached result is considered fresh (no automatic refetch on
  mount/window-focus during that window). This app sets a non-zero default (`staleTime: 60_000` in
  `makeQueryClient()`, `providers/query-provider.tsx`) at the `QueryClient` level, overriding React
  Query's own out-of-the-box default of `0` (always stale, refetches on every mount/focus) — a
  specific query can still override this per-call if it genuinely needs fresher or staler data than
  that baseline.
- **Invalidation**: after a mutation changes server state, call `queryClient.invalidateQueries({
  queryKey: queryKeys.<feature>.all })` in its `onSuccess` (see `data-fetching.md`). This marks
  matching cached queries stale and triggers a refetch for any currently-mounted observer.
  Invalidate-and-refetch is the default; manually calling `setQueryData` to patch the cache in
  place is an opt-in optimization for a specific UX need (e.g. optimistic updates), not the
  starting point — it's easy to leave the cache holding a shape that doesn't match what a real
  refetch would have returned.
- **One `QueryClient` per browser tab, a new one per server request**: `getQueryClient()`'s
  `isServer` branch (`@tanstack/react-query`'s own flag) creates a fresh client for every server
  render, but reuses one client across the whole browser session once client-side. This is the
  official TanStack Query + Next.js App Router pattern — a shared client on the server would leak
  cached data across different users' requests; a new client on every browser render would throw
  the cache away on every navigation.
- **Logout teardown runs in `onSettled`, never `onSuccess`, and ends in a hard navigation**:
  `useLogoutMutation` calls `clearAuth()` then `clearSessionQueries(queryClient)` whether
  `POST /v1/auth/logout` succeeds, fails, or never gets a response. Server-side revocation is
  best-effort (RFC 7009); gating the local wipe on a 200 lets a network drop, a 5xx, or an
  already-expired token trap the user signed in on a shared terminal. The caller
  (`app/(dashboard)/layout.tsx`) likewise redirects in `onSettled`, via
  `window.location.replace("/auth/login")` rather than `router.replace` — a client-side navigation
  keeps the in-memory `QueryClient` and Next's router cache alive, and the still-mounted dashboard
  re-creates query entries after the clear. Tokens are cleared before the cache so a mid-teardown
  re-render sees a signed-out store and keeps protected queries disabled. The forced-401 path in
  `utils/axios.ts` does the same wipe and redirects to `/auth/login?expired=1`, which the login page
  turns into the "Your session expired" banner — keep that param and banner; test flakes from
  unmocked requests are fixed with route mocks (see `testing.md`), not by removing the feedback.
- The React Query Devtools only mount in development (`process.env.NODE_ENV === "development"`) —
  never ship them to a production bundle.

## Persisted state → browser storage

Only state that must survive a reload or a new tab belongs in `localStorage`/`sessionStorage` —
it's not a general-purpose second state store, and anything that doesn't need to survive a
navigation should just be component state or the Zustand store above.

**All app state lives in one `localStorage` entry, `shikaly`, holding a single JSON object** —
`{ auth: { access_token, refresh_token, mfa_state }, tenancy: { scope }, gis: { basemap }, ui:
{ sidebar_collapsed } }`. `lib/local-storage.ts`'s `getItem`/`setItem`/`removeItem` take a dot
*path* into that object, not a top-level key, and `lib/storage-keys.ts`'s `STORAGE_KEYS` values are
those paths (`auth.access_token`, `ui.sidebar_collapsed`, …). Rules that follow from it:

- **The name `shikaly` appears once**, as the entry's name (`STORAGE_ROOT_KEY`). Never put a
  `shikaly.` prefix on a path or a nested key, and never write a `shikaly.*` top-level key — nothing
  reads it. Persisting a new value means adding a `STORAGE_KEYS` path,
  not calling `localStorage` (only `lib/local-storage.ts` may; `tests/architecture` enforces it), and
  never an inline string.
- **Recorded decision (supersedes the paragraph this replaces): logout wipes *all* persisted
  storage, not just `auth`.** `clearAuth` still removes only the three `auth.*` paths (it's also
  called from the forced-401 path in `utils/axios.ts`, which should keep being narrowly scoped to
  auth), but `useLogoutMutation` (`hooks/use-auth.ts`) additionally calls
  `clearAllStorage()` (`lib/local-storage.ts`) in the same `onSettled`, which runs
  `localStorage.clear()` + `sessionStorage.clear()` — removing the entire `shikaly` entry (scope,
  basemap, sidebar included) and the separate un-namespaced `theme` key. This was originally
  "signing out clears only `auth`, so scope/basemap/sidebar survive on a shared terminal" — that
  reasoning still holds for the *forced-401* auto-logout (`utils/axios.ts`), which is left
  untouched, but an explicit, user-initiated logout is now a deliberate full reset instead. Don't
  re-narrow `useLogoutMutation`'s teardown back to `clearAuth()` alone without checking this note
  first.
- **Every call reads the object fresh from storage and writes it back whole** — nothing is cached
  in memory, so a write from another tab is never overwritten by a stale copy. Keep it that way; a
  cached root would lose updates across tabs.
- **A `storage` event now fires for the whole entry, whatever path changed.**
  `hooks/use-local-storage.ts` ignores events for other keys and compares its own path's serialized
  value before re-rendering, so a write to `ui.*` doesn't re-render a component that only reads
  `gis.basemap`. A new subscriber must do the same comparison. (The Zustand stores don't listen to
  `storage` events at all, as before.)
- **No legacy-key migration.** The app is not in production, so old top-level `shikaly.<path>` keys
  and the misplaced `sidebar.collapsed` path are not read or moved. Don't re-add compatibility shims.
- **Malformed storage degrades, never throws**: a corrupt or non-object `shikaly` entry reads as
  empty and is replaced by the next write; a failing `localStorage` (private mode, quota, disabled)
  reads as "no value" and writes are dropped. A path that is empty or contains `__proto__`,
  `constructor` or `prototype` is a programmer error and does throw.
- **e2e/unit tests seed the object through `tests/e2e/support/local-storage.ts`**
  (`seedAuthTokens`, `seedLocalStorageEntries`, `setLocalStorageEntries`), which merge `STORAGE_KEYS`
  paths into `shikaly` — never `localStorage.setItem("shikaly.…")` inline. It merges rather than
  replaces so a per-page-load init script doesn't wipe state a test set in between.

**Recorded decision — the theme stays its own key.** `next-themes` keeps its default, un-namespaced
`theme` key (`storageKey` isn't set). The library reads and writes that key as a plain string, both
in its own code and in the inline script that sets the theme class before first paint (that script
is what prevents the flash), so it can't be pointed at a path inside a JSON object without giving up
the anti-flash script. Every other persisted value goes through `lib/local-storage.ts`; `theme` is
the one deliberate exception.

**Filter/search state is the one exception that belongs in the URL instead**: it should survive a
reload *and* be shareable/bookmarkable, and back/forward should step through it — none of which
`localStorage` gives you. Use `hooks/use-filters.ts`'s `nuqs`-backed hooks
(`useTableUrlState` for a table, `useFilterParams` for anything else) rather than either `useState` or
storage — see `architecture.md`'s "Reusable data tables" section for the full contract.

**Gotcha: that URL exception is for a *page's own* filter/search state — don't reach for it for
state a caller expects to carry across an in-app navigation, like `DashboardHeader`'s Region →
Assembly "Scope" selector.** `hooks/use-scope-selector.ts` originally kept its selection in
`?region=...&district=...` via `useFilterParams`, on the reasoning that a reload or a shared link
should restore it — but the URL is per-route: a plain `<Link>` to a different dashboard page
doesn't carry query params over, so every in-app navigation silently reset the Scope selection back
to "nothing selected," which the Region/Assembly `Select`s can't tell apart from "the API returned
zero Regions/Assemblies" (both render the same disabled/empty-state label). `lib/scope-store.ts`
now holds it instead — the same synchronous-init, `localStorage`-backed Zustand pattern
`lib/auth-store.ts` uses — so the selection survives both a reload and every route change, and only
changes when the caller actually picks something. Reach for this pattern (a persisted Zustand
store, not the URL) for any other state that's conceptually "the caller's current context," not
one page's filters — `architecture.md`'s "Breadcrumbs are page routes, not scope" section has the
same Scope-is-global framing from the UI side.

**`region`/`district` hold one more sentinel besides `""` ("not resolved yet"): `SCOPE_ALL_VALUE`
(`"all"`)**, meaning "no single one chosen — viewing the broader scope" (a national caller's "All
Regions," or any unlocked caller's "All MMDAs in Region"). The store itself stays dumb (just
persists whatever string it's given, same as before); the locking/defaulting logic that decides
*when* a level is forced to a concrete id vs. `SCOPE_ALL_VALUE` lives in `useScopeSelector`, keyed
off the caller's own tenancy scope (`useCallerScope` — see `.ai/rules/authorization.md`'s "Tenancy
scope" section). Any consumer reading `region`/`district` directly (`property-create-drawer.tsx`'s
`assembly_id`, the `/properties` table and `PropertiesStatCards`' filter) has to treat `""` and
`SCOPE_ALL_VALUE` the same way — "no concrete id to act on" — not just check truthiness, since
`SCOPE_ALL_VALUE` is itself a non-empty, truthy string.

**Next.js-specific gotcha**: `localStorage`/`sessionStorage` don't exist during server rendering —
every read/write must guard for `typeof window === "undefined"`. A component whose first render
depends on stored data needs either the store's synchronous-init pattern above, or a hydration gate
(`useIsHydrated`, built on `useSyncExternalStore` — React's own recommended mechanism for a value
that legitimately differs between server and client) — not a naive `useState` + `useEffect` pair,
which causes an extra render and a visible flash of the wrong content before the effect corrects
it.

**Gotcha: the store's synchronous-init pattern (above) reads storage *before React renders at
all*, which is earlier than `useIsHydrated` can account for.** `lib/auth-store.ts`'s
`readInitialState()` runs at module-evaluation time, not inside a component — so on the client,
`isAuthenticated` is already `true` (a returning user's real token) from the very first tick,
strictly before `useIsHydrated`'s `useSyncExternalStore` has a chance to gate anything. Everything
downstream that's correctly gated on `mounted && isAuthenticated` (e.g.
`hooks/use-scope-selector.ts`'s queries) still resolves to the same disabled/loading value on the
server and on the client's hydration-matching render — `mounted` alone already forces that — but a
returning user's browser extension or autofill manager touching a disabled/aria attribute on a
form control between the server response and React attaching is a real, app-independent source of
a one-attribute hydration mismatch that no amount of gating in our own code prevents (React's own
hydration-mismatch docs name this explicitly). Where that's shown up
(`components/layout/scope-select.tsx`'s `SelectTrigger`), the fix is a narrowly-scoped
`suppressHydrationWarning` on that one attribute-bearing element, not broader gating — the
underlying value is already provably correct by the time our own render runs, and the control
still self-corrects within one tick after mount regardless.

**`suppressHydrationWarning` doesn't cascade to descendants — a mismatch one level deeper needs its
own copy.** `scope-select.tsx`'s nested `SelectValue` hit this separately from the `SelectTrigger`
case above: server-side the query is disabled/has no data yet, so Base UI's `Select.Value` renders
its own internal placeholder mode (a bare `data-placeholder` span, no text) — but the first client
render can already have real `level.options` (a query cache hit, or simply resolving faster than
the server snapshot implied), so the formatter passed as `SelectValue`'s children runs and fills in
actual label text instead. That's a second, distinct text-content mismatch on the child `span`, not
covered by the `suppressHydrationWarning` already sitting on the parent `SelectTrigger`. Same fix,
applied again at that specific node (`SelectValue` also takes `suppressHydrationWarning` and
forwards it through to Base UI's underlying span) — don't try to solve it by gating the whole
`Select` behind a `mounted` check, which would reintroduce the extra-render flash this pattern
exists to avoid.

**Never persist a bearer-capable token to `localStorage`/`sessionStorage`.** If a value is, by
itself, sufficient for a client to complete a sensitive server action — a password-reset
`reset_ticket` is the clearest example: api-1.yaml's `ResetPasswordRequest` accepts
`{reset_ticket, otp, password, password_confirmation}` with no identifier field at all — treat it
as a credential, not ordinary UI state. Persisting it (even under a short TTL) means anyone who
later reads that storage — a shared/public device, or an unrelated stored-XSS payload running at
any point in that window — can complete the sensitive action themselves as long as they also
obtain the matching OTP, without ever having to know the account identifier that's supposed to gate
the flow in the first place. Keep tokens like this in plain component state only; accept that a
reload drops the in-progress flow back to its starting step rather than trying to preserve it.
`app/auth/forgot-password/page.tsx`'s `resetTicket` is the reference example of this — it used to
be persisted alongside the identifier under a 15-minute TTL to survive a reload, which was exactly
this hole, and was deliberately changed to in-memory-only state instead.

## Till data → IndexedDB (`lib/till-db.ts`)

A paired till keeps everything it needs to sell offline in one IndexedDB database, `shikaly-till`,
opened only through `lib/till-db.ts` (the `idb` package). Never call `indexedDB` directly elsewhere.
Stores: `meta` (the till identity with its device token, the bootstrap `changes_cursor`,
`last_sync_at`, and the persisted React Query cache), `sections` (one record per bootstrap section),
`products` (the catalogue, keyed by product id), `outbox` (every till write waiting to sync, keyed by
operation id), `receipts` (sales rung up on this till, keyed by receipt number, for offline
refunds and reprints) and `pin_verifiers` (offline PIN verifiers, keyed by phone).

- **The device token lives only in IndexedDB**, never in `localStorage`. It is a bearer-capable
  credential for the till's own endpoints; the rule above about tokens in web storage still applies
  to everything else. Revocation (`DEVICE_REVOKED`, or `DEVICE_TOKEN_INVALID` on a request that sent
  the token) wipes the whole database (`handleTillRevoked`, called from the axios interceptor). Only a
  till page (`isTillPath`: `/till`, `/pos`) also signs the cashier out and goes to `/till?revoked=1`;
  anywhere else the page stays put. The outbox only flushes on `isTillSyncPath` pages (the till pages
  and `/dashboard`), so public pages never send the device token at all.
- **Reads are asynchronous, so gates wait for them.** `useTillStore` (`lib/till-store.ts`) starts
  `unknown`, reads the identity once per page load, and becomes `paired` or `unpaired`. A till route
  shows only its neutral loader until then (directive 14); it never assumes "unpaired" before the
  read resolves.
- **The outbox replaces the old `pos.offline_queue` localStorage key.** `lib/outbox-store.ts` mirrors
  it in memory, writes through to IndexedDB on every change and tells other tabs over a
  `BroadcastChannel`. Entries carry a `kind` (`sale`, `shift_open`, `shift_close`, `refund`, `cash_movement`, `product_create`), a
  human-readable `reference` and amount for the Sync screen, and `dependsOn` when they need an
  earlier entry first (a sale on a shift opened offline). Every entry records who rang it up when
  it is queued: `cashierUserId` (the signed-in cashier), `shiftId` and `queuedAt`, sent as
  `cashier_user_id`, `shift_id` and `recorded_at`. Flushing only copies them out and never stamps
  the cashier who happens to be signed in at flush time, so a queue left by cashier A and flushed
  after B signs in still credits A. Flushing (`hooks/use-offline-sync.ts`) needs only the till
  identity: it sends `X-Device-Token` always and the cashier's bearer only while one is signed in
  and the till is unlocked (`outboxAuthorization`), and a 401 on a device-token-only request never
  triggers the session refresh or sign-in redirect. Cash movements
  (pay-in, payout, drop; `lib/cash-movements.ts`) go to `POST /v1/pos/shifts/{shift}/cash-movements`
  online and queue as `cash_movement` offline, on a shift opened offline, or when the request gets no
  response at all; `client_operation_id` is the operation id, so a replay is safe. The entry's
  `reference` is the human label ("Payout: Fuel"), which the Sync screen shows. The shift close
  screen lists the server's movements plus the queued ones for that shift (`mergeCashMovements`);
  expected cash stays blind until the count, then the summary shows pay-ins, payouts and drops.
  triggers the session refresh or sign-in redirect. There is no cash
  movement kind: neither the backend nor the web has cash movements yet.
- **Offline PIN sign-in (decision).** The server never sends PIN hashes. After a successful online
  `/v1/till/pin-login` the till stores its own verifier, PBKDF2-SHA256 (WebCrypto, 310,000
  iterations) of the PIN with salt = the device's `offline_salt` (from the claim or a bootstrap
  section) + the phone in E.164 (`lib/offline-pin.ts`, `hooks/use-offline-pin.ts`). PBKDF2 was
  chosen over argon2id to avoid a WASM dependency; the per-device salt and lockout carry the
  weight. Offline, `/till` checks phone + PIN against it: unknown staff are told to sign in once
  online on this till; sign-in is refused once `offline_hours` (settings section, default 12) have
  passed since the till last reached the server (`last_sync_at`, `last_online_at`, section
  `fetched_at`); 5 wrong PINs lock that phone on this till for 15 minutes (the server's `iam.pin`
  values, counted at `pos.offline_pin_failures`, shown through the same lockout countdown). An
  offline sign-in has no tokens: `offlineCashier` in the auth store (`pos.offline_session`) counts as
  signed in, the profile, business and branch queries are seeded from the bootstrap, a 401 never
  bounces it to sign-in, and once the connection is back and no sale is open the till locks so the
  cashier signs in online. Every entry queued in it carries `offlineSession` (sent as
  `offline_session: true`); refunds are blocked in the UI and the server rejects them with
  `SYNC_OFFLINE_NOT_ALLOWED`.
- **The staff picker follows the stored roster.** `/till` re-reads `listStaffProfiles` whenever
  `useTillRefresh` rewrites `staff_login` (its `staffVersion`), on `online` and on window focus.
  Phones are normalised to E.164 on read. Staff with `has_pin: false` (no hash) still get a tile,
  disabled, with "PIN not set, ask a manager"; a bundle without `has_pin` counts a hash as a PIN.
- **React Query hydrates from IndexedDB first.** `providers/query-provider.tsx` persists only the
  till's query roots (`identity`, `tenancy`, `reference`, `shifts`, `sell`, `payment-options`) with
  `PersistQueryClientProvider`; `useTillSeed` fills the catalogue and current shift from the
  bootstrap data when the cache has nothing, marked stale so the network refreshes them when online.
  Offline, a shift gate treats seeded or persisted data as fetched. A shift read that got no response at all (server down while the browser is online) counts as offline too, so the kept open shift opens the till; an error reply (4xx/5xx) still never does.
- **The till's catalogue is local-first (decision).** On a paired till `useSellCatalogueQuery` reads
  the whole IndexedDB `products` store (`loadLocalFirstCatalogue`); online it first runs
  `pullTillChanges` (the changes feed, one pull per tab at a time, a changed `products` section is
  replaced whole so server deletes and archives drop out). A failed pull still returns the local
  list; only an empty store surfaces the error, and the POS shows its "couldn't reach the server"
  banner only then. Search filters that full list, so it is never limited to a first page. The query
  runs with `networkMode: "always"`, the query client seeds `onlineManager` from
  `navigator.onLine` at startup, `/pos` waits for `useTillSeed` before enabling the catalogue, and
  `useTillRefresh` forgets its "already pulled" marker whenever it is disabled (offline), so every
  reconnect pulls again. `useNetworkStatus` reports offline after an `online` event until a ping of
  the API's `/up` gets through (`services/health.service.ts`).
- **Products created offline (decision).** The product editor's create, offline (or with no response
  at all) on a paired till, mints the product and variant UUIDs with `crypto.randomUUID()`, writes the
  product to the IndexedDB `products` store with `pending_sync: true` and queues a `product_create`
  entry (`lib/offline-products.ts`; payload `product_id`, `variant_id`, `name`, `sku`, `barcode`,
  `category_id`, `category_name`, `unit`, `price_minor`, `cost_price_minor`, `currency`,
  `opening_quantity`, `low_stock_threshold`; the server keeps the ids). Only plain products (no
  options) can be created offline. A sale selling such a product queues behind its create even when
  online: `dependsOn` (the one id sent as `depends_on`) is the offline shift if any, else the first
  create, and `waitsFor` holds the rest, which only the device's flush order honours. A products
  re-download keeps local products whose create is still in the outbox.
- **No migration of the old keys** (`pos.device`, `pos.offline_queue`): the app is not in production.

## Related

- `data-fetching.md` — the query-key factory shape, the `services/`/`hooks/` split.
- `architecture.md` — where the store and storage helper live in the directory layout.

## Locking a till or the back office

Locking sets `locked` in the auth store (persisted at `auth.till_locked`), not only a navigation to `/till` (the paired till's phone and PIN screen; there is no staff picker). Every protected layout or page (POS pages, dashboard, admin) treats `isAuthenticated && locked` like signed out for the PIN screen: it disables session queries and redirects to the PIN sign-in. Any `setTokens` or `clearAuth` clears the flag. The store re-reads the flag on `storage` and `pageshow` so another tab or a page restored by Back cannot show an unlocked till. A new protected route must add the same check.

**"Signed in" means holding tokens and not being locked (decision).** Read it with `useSignedIn()`
(`selectSignedIn` in `lib/auth-store.ts`), never the bare `isAuthenticated`, anywhere that decides
"signed in or not" (public pages' nav, `/login`'s already-signed-in redirect, `/portal`). A locked
till is signed out everywhere but `/till`: public pages show the signed-out nav plus a "Return to
till" link (`selectTillLocked`), `/login` shows the form (a password sign-in clears the lock through
`setTokens`) and `/portal` sends a locked session to `/login`. A till revoked while the browser is
off a till page still clears a locked session (it can no longer be unlocked), with no navigation.
