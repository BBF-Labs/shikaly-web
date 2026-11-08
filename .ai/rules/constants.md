# Constants, Config, and Assets

## Named constants over magic values

A literal number or string that means something beyond itself gets a named constant
(`UPPER_SNAKE_CASE`) declared at the top of the file that uses it — not inlined at every call site.

A constant used by exactly one file stays local to that file. Once the same value is genuinely
needed by more than one file, promote it to a shared location at that point — not before, the same
"don't pre-populate ahead of real need" principle `data-fetching.md`'s query-keys section already
follows.

A promoted, shared constant doesn't become a scattered named export re-exported through an index —
it joins one centralized object, the same shape `CONFIG` (`utils/config.ts`) and `queryKeys`
(`lib/query-keys.ts`) already take: `SOME_CONSTANTS.THING`, not a standalone `THING` export. One
object per concern, grouped, not a pile of individual top-level constants a barrel happens to
re-export.

`lib/constants.ts` holds the app-wide ones:

- **`PAGINATION`** — `DEFAULT_PAGE_SIZE` (10, every table that doesn't ask for another size),
  `COMPACT_PAGE_SIZE` (6, the revenue and payments exception queue cards), `MAX_PER_PAGE` (100, the
  `per_page` ceiling of most list endpoints and the size `fetchAllPages` reads at) and
  `MAX_PER_PAGE_LARGE` (200, for `GET /v1/field-assignments` and the Assembly/Zone lookups read in one
  page). A service or hook never writes a bare `per_page: 100`.
- **`SEARCH`** — `MIN_LENGTH` (3), the fewest characters a backend type-ahead waits for (the user
  picker and the "Link ratepayer" dialog).
- **`ROUTES`** — `LANDING` (`/executive`), where sign-in, the root page, `AccessDenied` and the header
  logo send people, and `PROFILE` (`/profile`, the header's profile menu). The rest of the route list is
  `NAV_ITEMS` (`lib/navigation.ts`); don't type `"/executive"` again.
- **`API_ERROR_CODES`** — the error-envelope `code`s the UI reacts to by name (read with `getErrorCode`,
  `lib/errors.ts`), e.g. `CURRENT_PASSWORD_INVALID`, `MFA_FACTOR_REQUIRED`. Add a code here before
  branching on it.

A constant that only one file uses (the properties page's ratepayer-search page size of 20) stays
local, as above. Permission codes follow the same rule in `lib/authorization.ts`
(`IAM_READ_PERMISSIONS`, `FIELD_ASSIGNMENT_PERMISSIONS`): the one place a code is written down, never
an inline `"field.assignments.issue"` at a call site.

**Config doesn't live in `mock/`.** The sidebar's route list (`lib/navigation.ts`) and the header's
scope options (`hooks/use-scope-selector.ts`) are real configuration; `mock/` holds only the
fixtures of dashboards that still render mock data, and only those pages import it.

## Shared display helpers and the "all" value live in `lib/`, once

Recorded exception to the "one centralized object" shape above: these are functions and single
sentinels that already have one import path (`@/lib/utils`, `@/lib/status-variant`), so they stay
standalone exports. What matters is that there is **one** of each: a page, column file or component
never declares its own copy.

- **"No filter" value:** `ALL_FILTER_VALUE` (`lib/utils.ts`). Every filter `Select`, URL default and
  "is anything filtered?" check uses it, never an inline `"all"`. `SCOPE_ALL_VALUE`
  (`lib/scope-store.ts`) is an alias of it, kept as its own name only because it means "viewing the
  broader scope" rather than "no filter". Don't redeclare the literal.
- **Status → `Badge` tone:** `statusVariant(status, { pending?, fallback? })` (`lib/status-variant.ts`),
  or `createStatusColumn` in `shared-columns.tsx`. One mapping for every table and detail view
  ("inactive" is `destructive` everywhere). A table that needs a different tone for *unrecognised* or
  *pending* values passes `fallback`/`pending`; it doesn't write its own regex. Teach a new status word by
  extending the shared pattern (and `tests/unit/status-variant.test.ts`), not by forking. A free-text
  field that reads like a status (a field visit's `outcome`) goes through the same function.
- **Money:** `lib/money.ts`: `formatMoney(minor, currency, exponent?)` (`Intl.NumberFormat`, narrow
  symbol, e.g. "GH₵1,234.50"), `formatMoneyAmount` (bare number for a column whose header states the
  unit), `formatSignedMoney`, `parseMoney(text, currency)` and `currencyExponent`. In a component use
  `useBusinessCurrency()` (`{ currency, exponent, format, formatAmount, formatSigned, parse }`): it
  reads the business currency and the `ref_currencies` exponent. There is no `"GHS"` fallback: while the
  currency is unknown `format` renders `—`. No hand-written symbol maps, no `/ 100`, no hardcoded
  "GHS"/"₵" outside `lib/money.ts`, the landing page's marketing copy and the plan add-on price list.
  Currency-specific data with no API source yet (`GHS_DENOMINATIONS`, the note ladder in
  `lib/pos-cart.ts`, `USD_EXCHANGE_BENCHMARKS`) is commented as such.
- **Reference data:** business types, units, tax codes, banks, mobile-money networks, currencies and
  countries come from `reference/*` through `useReferenceData` / the `use-reference` hooks. Never add
  a hardcoded list of them; a UI that only exists for some business types asks
  `useBusinessCapabilities().has("batch_expiry")` (and so on) and renders the generic UI for an empty list.
- **Dates:** `formatDate` ("15 Sep 2026") and `formatDateTime` ("15 Sep 2026, 14:30"), both `en-GB`,
  both `""` for a missing or unparseable value. A stand-in is the caller's:
  `formatDateTime(v) || "Not closed"`. No `Intl.DateTimeFormat`/`toLocaleDateString` in a component or
  column file.
- **Text:** `humanize` (`"pending_approval"` → `"Pending approval"`) and `optionsFrom(values, allLabel)`
  (a filter's options from the values actually present, led by the "All …" option), both in
  `lib/utils.ts`.
- `lib/` never imports from `components/`. A helper that a component and `lib/` both need lives in `lib/`.

## Environment/config variables

Every environment variable is read in exactly one place — the config module — and exposed through
one typed object. No other file reads `process.env.NEXT_PUBLIC_*` directly; this is the same
principle as `data-fetching.md`'s single-HTTP-client rule — one authoritative source for an
external input, not one per call site. Adding a new env var means adding it to the config module
first, never destructuring `process.env` inline wherever it happens to be needed.

Next.js inlines `NEXT_PUBLIC_*` variables at **build time** into client bundles. When containerizing
the production image, Docker's runtime `env_file` is not enough — any `NEXT_PUBLIC_*` variables
must be forwarded via `args` in `docker-compose.yml` and declared as `ARG` / `ENV` in the `builder`
stage of `Dockerfile`. The Reverb vars (`NEXT_PUBLIC_REVERB_APP_KEY`, `_HOST`, `_PORT`, `_SCHEME`, exposed as
`CONFIG.REVERB`) follow this; an empty key turns realtime off, so they have no missing-variable warning.

## Static assets (images, fonts)

- Images live under a dedicated assets folder, kebab-case filenames, no spaces. A filename
  containing a space or a numeric suffix (` 1`, ` copy`, ` final`) is a sign of an accidental
  duplicate upload, not a naming choice — delete the stray one rather than keeping both around.
- Reference a real content image through the framework's image component, not a bare `<img>`.
  Remote images from hosts we don't control (e.g. property photos from the API) use
  `<Image fill unoptimized>`: `unoptimized` skips the loader, which is where `next/image` enforces
  `images.remotePatterns`, so no per-host config is needed. Recorded exception: Google Maps
  InfoWindow content is built as plain DOM (it isn't React), so the GIS map's property card
  (`components/gis/property-info-card.ts`) uses a `document.createElement("img")` there.
- Fonts are loaded once, in one shared module, and every component consumes the resulting shared
  export rather than importing a font directly.

## Related

- `data-fetching.md` — the single-source-of-truth principle this mirrors for HTTP/env/constants.
- `naming.md` — file and export naming conventions generally.
