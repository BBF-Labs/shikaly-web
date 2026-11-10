# UI and Component Standards

Governs: `components/**`, `app/**`, and any file rendering markup or styling.

---

## 1. Golden Rule: Never Use Native HTML Elements When a UI Primitive Exists

If a component exists under `@/components/ui/`, you **MUST** use it. Do not write raw, unstyled, or ad-hoc styled native HTML elements (`<button>`, `<input>`, `<select>`, modal overlay `<div>`s, floating toast banners, etc.).

### Buttons & Interactive Links
- **Always** use `Button` or `ButtonLink` from `@/components/ui/button`.
- **Never** write:
  - `<button className="px-4 py-2 bg-green-600 ...">` ❌
  - `<button type="submit">` ❌
  - `<button onClick={onClose} className="absolute top-2 right-2">✕</button>` ❌
  - `<Link href="..." className="btn btn-primary">` ❌
  - `<a href="..." className="...">` for in-app navigation ❌
- **Correct usage**:
  - `<Button variant="forest" size="sm" onClick={handleSave}>Save</Button>`
  - `<Button variant="outline" size="sm" onClick={onClose}><X className="size-4" aria-hidden="true" /><span className="sr-only">Close</span></Button>`
  - `<ButtonLink href={ROUTES.SHIFTS} variant="outline" size="sm"><Calendar className="size-3.5" aria-hidden="true" /><span>Shifts</span></ButtonLink>`
- **Button Variants**:
  - `forest`: Primary brand CTA (dark green, 3D tactile elevation).
  - `ember`: High-emphasis accent action or alert CTA (coral orange).
  - `outline`: Secondary actions, filters, navigation links, and standard toolbar buttons.
  - `secondary`: Subdued background action.
  - `ghost`: Borderless, low-visual-weight interactive targets (inline text actions, never table row actions).
  - **Outline has a visible edge (decision)**: `outline` is `bg-(--lp-bg)` with a thin inset ring and a translucent ink
    hover, so it stays visible on `--lp-surface` tables and while its row is hovered. Table row actions always use
    `outline` (`size="sm"`/`"xs"`, icon-only ones `icon-sm`), and the cell stops click propagation when the row itself
    is clickable.
- **Switches**: use `Switch` from `@/components/ui/switch` (`checked`, `onCheckedChange`, `label`); don't hand-build
  `role="switch"` buttons.
- **Status pills**: `Badge` variants `success`, `info` and `violet` map to `--lp-mint`, `--lp-green` and `--lp-black`
  tokens. Never use raw emerald/blue/violet classes for pills; use `Badge` or `chipClass`.
  - `destructive` / `danger`: Irreversible destructive actions (delete, void, cancel).
  - `link`: Inline text link styling with button accessibility.
- **Flat feel (decision, replaces the old offset-shadow style)**: buttons are pill-shaped and flat, with a
  colour change on hover and `active:scale-[0.97]` press feedback. No offset or hard shadows and no thick ink
  borders anywhere in the app; separate surfaces with tone (`bg-card` on `bg-bg`, `ring-1 ring-border`).
  Colours come from theme tokens (`text-ink`, `bg-bg-2`, `bg-card`, `border-border`), never raw hex, so the dark
  theme works without per-component overrides.

### Form Controls & Inputs
- **Text & Search Inputs**: Always use `Input` from `@/components/ui/input`.
  - Supports `leftIcon` and `rightIcon` props (e.g. `leftIcon={<Search className="size-4" />}`).
  - Always link with an accessible `<label>` using `htmlFor` and a generated `useId()`.
- **Password Fields**: Always use `PasswordInput` from `@/components/ui/password-input` (handles visibility toggle and ARIA attributes).
- **Select Dropdowns**: Always use `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem` from `@/components/ui/select`. Never use native `<select>`, including small inline controls (the reports "Group by" uses `Select` with `items`). `Select` derives the trigger's label from its `SelectItem` children (so a UUID-valued select shows the name, even when the options load late); items rendered through a custom wrapper component aren't discoverable, so pass `items` to the root explicitly there.
- **Dates**: Always use `DatePicker` from `@/components/ui/date-picker` (`mode="single"` with `minDate`/`maxDate`, or `mode="range"`). Never use a native `<input type="date">`. Build day strings with `formatDayISO` from `@/lib`, never `new Date().toISOString().split("T")[0]` (that is the UTC day and can be yesterday on the till). Picker presets map to the backend `DateRangeResolver` through `toServerRangePreset`: `today/week/month/year` are sent as `range_preset` `day/week/month/year` (the server resolves the full period, the picker runs to today, and the totals match because future days hold no sales); every other range, including last 7/30 days, is sent as `custom` with explicit `start_date`/`end_date`. `toRangeQueryParams(preset, range)` builds those query params; the dashboard home and reports both use it, and the home's picker state lives in its page, not the component.

### Containers, Cards & Modals
- **Cards**: Use `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` from `@/components/ui/card`.
- **KPI Metrics**: Use `KpiCard` from `@/components/ui/kpi-card` for dashboard summary metrics.
- **Selectable Options / Configuration Tiles**: Use `OptionCard` from `@/components/ui/option-card`.
- **Modals & Dialogs**: Always use Radix-backed `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter` from `@/components/ui/dialog`.
  - Never roll custom modal overlays (`<div className="fixed inset-0 bg-black/60 ...">`).
- **Drawers & Slide-overs**: Use `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle` from `@/components/ui/sheet`.
- **Context Menus & Popovers**: Use `DropdownMenu` from `@/components/ui/dropdown-menu` and `Popover` from `@/components/ui/popover`.
- **Toasts & Feedback**: Always use `toast.success()`, `toast.error()`, `toast.info()`, `toast.warning()` from `"sonner"` (configured with `@/components/ui/sonner`). Never create ad-hoc floating alert banners with `setTimeout`.

---

## 2. Component Import Rules

1. **NO Barrel File for `components/ui/`**:
   - Directly import each primitive: `import { Button } from "@/components/ui/button";`.
   - Never create `components/ui/index.ts` and never write `import { Button } from "@/components/ui";`. This is strictly enforced by architecture tests (`no component ui barrel file`).
2. **Domain Barrels**:
   - Domain directories (`components/auth`, `components/dashboard`, `components/pos`, `components/tables`, `components/compliance`, `components/layout`, `components/pay`) **must** be imported via their domain barrel:
     `import { StaffShiftsView } from "@/components/dashboard";`
3. **Class Name Merger**:
   - Always `import { cn } from "@/lib/utils";`. Never import from `"cn"` or `"clsx"` directly.

---

## 3. Color Tokens & Theme Architecture

### No Arbitrary or Raw Tailwind Color Classes
Do **not** use arbitrary Tailwind utility colors (`bg-zinc-950`, `bg-zinc-900`, `text-amber-500`, `bg-slate-800`, `bg-gray-100`, `text-blue-600`) or hardcoded hex strings in components.

Always use the design system tokens:
- **Brand Tokens**:
  - `forest` (`#0e3022`), `forest-dark` (`#092218`), `forest-light` (`#1b4d38`)
  - `mint` (`#93e2bb`), `mint-ink` (`#0c3624`)
  - `charcoal` (`#10251b`), `charcoal-dark` (`#0a1711`)
  - `sand` (`#fcfbf7`), `sand-light` (`#f5f2eb`), `cream` (`#fdfbf7`)
  - `ember` (`#ff6b4a`), `ember-dark` (`#e55333`)
  - `stone` (`#6b7a70`), `stone-light` (`#a4b0a7`)
- **Semantic CSS Variable Tokens**:
  - `bg-background`, `text-foreground`
  - `bg-card`, `text-card-foreground`
  - `border-border`
  - `bg-muted`, `text-muted-foreground`
  - `bg-accent`, `text-accent-foreground`
  - `bg-destructive`, `text-destructive-foreground`

### Theme Split: Auth Screens vs Dashboard & POS
1. **Account / Auth Screens (`app/(auth)/**`, `components/auth/**`)**:
   - Use their dedicated light palette (`sand`, `forest`, `mint`, `ember`, `charcoal`, `stone`).
   - Must **remain light** regardless of system or user dark mode preferences.
   - Built with `components/auth/` components, preserving the zero-scroll single-viewport layout.
2. **Dashboard & POS Screens (`app/(dashboard)/**`, `app/(pos)/**`)**:
   - Must fully support **both Light and Dark themes** using semantic tokens.
   - Always pair light surfaces with dark variants:
     `bg-white dark:bg-card border-stone/15 dark:border-border text-charcoal dark:text-foreground`.
   - Never write bare `bg-white` or `text-black` without dark mode counterparts in dashboard or POS screens.

---

## 4. Typography & Hierarchy

- **Display & Headings**: `font-display` (Bricolage Grotesque) or `font-heading`.
- **Body & Controls**: `font-body` (DM Sans / Inter).
- **Monospace & Numbers**: `font-mono` / `mono` for currency, barcodes, transaction IDs, quantities, Kiosk PINs, and timestamps.
- **Hierarchy Structure**:
  - Exactly one `<h1>` per page.
  - Section headers use `<Eyebrow>` to provide domain context before the title.
  - Subtext uses `text-stone dark:text-muted-foreground text-sm`.

---

## 5. Micro-Interactions, Motion & States

- **Loading States**:
  - Buttons undergoing asynchronous mutation must display `<Loader2 className="size-4 animate-spin" />` and set `disabled={isLoading}`.
  - Data containers loading initial data must use skeletons (`Skeleton` from `@/components/ui/skeleton`), never jarring blank white spaces.
- **Empty States**:
  - Data tables and list cards must provide an informative empty state with a Lucide icon tile, clear title, and action button.
- **Disabled State**:
  - Standard `disabled:opacity-50 disabled:pointer-events-none`.

---

## 6. Accessibility (A11y) Standards

- **Interactive Element Labels**:
  - Every icon-only button must have an explicit `aria-label` or `<span className="sr-only">`.
- **Decorative Elements**:
  - All Lucide icons used alongside text must specify `aria-hidden="true"`.
- **Form Associations**:
  - Every form input must have a linked `<label htmlFor={id}>` where `id` is generated with `useId()`.
- **Keyboard Navigation**:
  - All interactive elements must maintain clear focus rings:
    `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`.

---

## 7. Data Tables and Page View Architecture

### Tables Standalone — Never Wrap Tables in Cards
- **Never** wrap entire tables, search toolbars, or section headers inside `<Card>`, `<CardHeader>`, `<CardTitle>`, or `<CardContent>`.
- In dashboard and admin views, **tables stand alone** as first-class page structures (following `inventory-view.tsx`, `staff-members-view.tsx`, and `sales-history-view.tsx`).

### Structural Order for Table Pages & Views:
1. **Texts & Headings on Top**:
   - The section heading (`<h1>`, `<h2>`, or `<h3>`), optional eyebrow badge, and explanatory subtext (`<p className="mt-1 text-xs text-stone dark:text-muted-foreground">`) sit at the top of the view.
   - Right-side status badges or count indicators (e.g. `<Badge variant="outline">{count} items</Badge>`) align beside the heading.
2. **Search & Filter Toolbar on Top**:
   - Sits directly below the heading text and immediately above the table.
   - Search input stretches to fill available horizontal space (`className="relative min-w-60 flex-1"`).
   - Filter segmented controls, select dropdowns, and primary CTA action buttons group on the right (`className="flex flex-wrap items-center gap-2 sm:ml-auto shrink-0 justify-end"`).
3. **Standalone Table Container**:
   - Wrapped directly in an overflow container with rounded borders:
     `<div className="overflow-x-auto rounded-[1.25rem] border border-stone/20 bg-white dark:border-border dark:bg-card">`.
   - Use `<Table>`, `<TableHeader className="bg-stone-50/50 dark:bg-muted/30">`, `<TableRow>`, `<TableHead>`, `<TableBody>`, `<TableCell>`.
   - Table rows use subtle hover feedback: `<TableRow className="transition-colors hover:bg-muted/40">`.
   - Empty states render cleanly inside a full-span `<TableCell colSpan={N}>` with an icon tile, title, and clear guidance.


---

## Charts (decision)

- All charts come from `components/charts/` (trend, column and stacked column, ranked bars, waterfall, heatmap, meter,
  sparkline, stat tile). No new chart is written inline and no pie or donut is used: part-to-whole is a stacked column or a
  ranked list, magnitude is ranked bars, one number is a stat tile.
- Colour by job. Categorical series use `--chart-1..3` (ember, blue, green, in that order, never cycled); the emphasis colour is
  `--chart-1` on a quiet grey; sequential is one hue (`--chart-1` mixed into the surface). The palette was checked with the
  dataviz `validate_palette.js` for light (surface `#f3ede4`) and dark (surface `#16201b`); re-run it if a token changes.
- Every chart has a hover or focus tooltip (`ChartTooltip`), keyboard arrows, a "Table" toggle in `ChartCard`, a legend when
  there are two or more series, and respects reduced motion. Text is always in ink tokens, never the series colour.
- A comparison against the previous period is drawn dashed and thinner, never filled; no dual axes.

## Optional features (decision)

Cash drawers and shifts, batch and expiry tracking, prescription classes, variants, serial numbers and weight units are
business capabilities (`useBusinessCapabilities`, `CAPABILITIES` in `lib/capabilities.ts`). A screen that mentions one of
them renders it only when the capability is on; a business without a drawer never sees shift, float or cash-count wording.

Shifts run for every business: a shift records who worked at which till and branch, and when it started and ended, and every
sale is tied to it (a business without a drawer gets a shift started automatically when its cashier opens the till or rings
the first sale). The cash drawer (`drawer_shifts` capability) only adds the opening float, the cash count when a shift ends
and the variance. Gate those cash parts on `hasDrawerShifts`, never the shift itself.

The drawer has its own switch in Store settings ("We count cash in a drawer"), shown only with `settings.manage`. It writes the
business's `capabilities.overrides` through `PUT /businesses/{id}/drawer`, never through the general settings endpoint. It
works for any business type.

## Money and unique values (decisions)

- Amounts show the currency symbol only (₵, not GH₵) through `formatMoney`. Where a figure can be long, stat tiles use
  `formatTile` from `useBusinessCurrency` (full up to 99,999.99, then `formatMoneyShort`: ₵1.2k, ₵1.4M) with the exact amount
  in `fullValue`. Never clip a number with `truncate`.
- Any field the server keeps unique (email, phone) shows a live "free or taken" hint while the person types
  (`useAvailability` + `AvailabilityHint`, debounced, format-checked first) on sign-up and on update screens. The page owns the
  hook; the form only receives `status` props. The final submit stays authoritative: a 422 lands on the same field.

## Product editor (decision)

`/dashboard/inventory/products/new` and `/dashboard/inventory/products/[productId]` are thin pages over
`useProductEditorActions` (`hooks/use-product-editor-actions.ts`, the route action hook) and the pure
`components/product-editor/*` (`ProductEditor` holds the drafts; `OptionEditor`, `VariantGrid`, `MediaGallery` are controlled).
All draft logic lives in `lib/product-editor.ts` (combinations, money text to minor units, photo validation, media links) with
unit tests; money is typed as major-unit text and converted with the currency exponent, never floats.

- **Options need the `variants` capability** (`useBusinessCapabilities`); without it the section is an upgrade hint, and a product
  that already has options shows them read only. The first time a plain product gets options, the person picks which combination
  today's variant becomes (`map_default_to`).
- **Combinations are sparse; variant rows are the source of truth.** Options only define the allowed values. The Options tab shows
  a tick grid (`CombinationPicker`: rows by columns for two options, a list otherwise); a `null` selection means every combination
  and is used only on first setup and in create mode. Save sends `combinations` (the ticked option-value maps) and the backend
  creates, revives (same row id) or archives to match. Edits to options carry ticks over with `migrateSelection` (rename keeps the
  value, a new option takes its first value, a removed value drops the combination), mirroring the backend's `migrateValues`.
- **Edit mode has one Save bar.** Tabs are Details, Options, Pricing & stock, Photos. A sticky bar appears only while something is
  dirty and saves in order: details, then options plus combinations, then variant rows (new combinations are matched to the rows
  the options save created, by combination key). Photos save instantly. `useUnsavedChangesGuard` asks before leaving (browser
  `beforeunload` plus in-app links and the back button).
- **A product's `media` only contains `ready` photos.** The detail response never lists `processing` ones, so the action hook
  tracks each upload's returned id, shows a "Processing" tile until that id appears in `media` (polling the product detail every
  `MEDIA_POLL_MS`), and offers Remove after `MEDIA_STALL_MS`. A photo still processing when the page reloads is not shown until
  it is ready. The generated spec types `option_values` / `map_default_to` as lists; the API takes the option name to value map,
  so `lib/product-editor.ts` casts in exactly two places.
- Inputs in this editor are 16px (`text-base`) at 44px height so iOS never zooms; the variant grid is a table from `md` up and
  stacked cards below.
