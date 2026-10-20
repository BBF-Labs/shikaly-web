# SEO

## The governing decision: this app is mostly private

Almost everything here sits behind authentication — sign-in, MFA, password reset, and every
dashboard route. Only the landing page is genuinely public content. "SEO" for this app mostly
means keeping the private surface **out** of search results, not maximizing rank for pages nobody
should be finding via search — a login page has no legitimate reason to be indexed, and a
municipal revenue dashboard being indexed would be a real information-exposure concern once it
holds real data.

**Every route that requires authentication sets `robots: { index: false, follow: false }` in its
own `metadata` export.** Do this at the layout level when the layout is a server component (no
`"use client"`); when it isn't (a layout that needs hooks/state can't export `metadata` — Next.js
only allows that from server components), set it on each page under that layout instead. Don't
restructure a client layout into a server/client split just to hoist the export up one level — the
per-page version is exactly as effective and much less invasive.

**Recorded pattern: a client `page.tsx` nested under `(dashboard)` that owns mutations
(`properties/new/page.tsx`) gets its noindex from a sibling server `layout.tsx`** (`properties/new/
layout.tsx` — just `metadata` + `return children`), since the page itself can't export `metadata`.
This is now the shape of every dashboard page that owns hooks (see `architecture.md`, "Components
are pure by default").

This is mechanically enforced, not just documented — `tests/architecture/seo.tests.ts` scans every
route under an authenticated route group for this declaration. A new authenticated page that
doesn't set it fails that check.

`app/robots.ts` is the belt-and-suspenders complement to this, disallowing `/auth` plus every route
in `NAV_ITEMS` (`lib/navigation.ts` — every dashboard route is private, so a new nav item is covered
without touching `robots.ts`) plus the private routes that aren't nav items (`ROUTES.PROFILE`) so crawlers don't even request them — but the `robots` metadata on each page is what actually
controls indexing; the disallow rule alone would not.

**Recorded exception: the public pay pages (`app/(public)/**`, `/pay` and `/pay/[token]`) are
reachable without auth but are not search content.** Their server `layout.tsx` sets noindex and
`referrer: "no-referrer"` (the link token is a bearer secret in the URL), and `robots.ts` disallows
`/pay/`. `tests/architecture/seo.tests.ts` checks the layout.

## Metadata

- The root layout's `metadata` sets the site-wide default `title`/`description` and a `title`
  template (`{ default: "...", template: "%s · ..." }`) so a public page only needs to set its own
  segment.
- A new genuinely public page gets its own meaningful `title`/`description` override. A private
  page doesn't need one beyond the `robots` field above — nobody should be reading its title in a
  search result.

## `robots.ts` / `sitemap.ts`

Both need the app's own public origin — read it from `CONFIG.SITE_URL`, never a hardcoded string
or a second, separate env-var read. This is a different value from the API base URL: one is where
this app is served from, the other is the backend it talks to.

`sitemap.ts` lists only routes that are genuinely public. Add a route to it in the same change that
makes that route public — don't pre-populate it with private or planned routes.

## What's already handled, don't regress it

Performance is part of SEO. This app already does the two things that matter most for it:
`next/font` with `display: "swap"` (no invisible-text flash while a font loads), and real content
images through the framework's image component rather than a bare `<img>`. Keep doing both as new
UI is added — neither needs revisiting, just not undoing.

## OpenGraph and Social Card Generation

OpenGraph and Twitter summary images are dynamically generated via `@vercel/og` (`next/og`) using native Next.js 16 file-based metadata routes (`app/opengraph-image.tsx` and `app/twitter-image.tsx`) at `1200x630`.
- Renders with embedded self-hosted brand fonts (`Bricolage Grotesque Bold` and `DM Sans Medium`) synchronously in Node runtime without external font latency or CDNs.
- Private authenticated routes continue to enforce `robots: { index: false, follow: false }` so crawlers never index private workspace data.
- Brand favicons and app icons are served in multi-format: vector `icon.svg` for modern browsers, 512x512 `icon.png`, 180x180 `apple-icon.png`, multi-resolution `favicon.ico`, and `manifest.ts` (`/manifest.webmanifest`).

## Out of scope for now

Structured data (JSON-LD) is not worth building until there is indexed editorial content (such as a public blog or changelog). Adding it now to the landing page would be unnecessary boilerplate.

## Related

- `architecture.md` — the pure-components/server-vs-client split this plugs into.
- `constants.md` — why `CONFIG` is the one place an env var like `SITE_URL` gets read.
