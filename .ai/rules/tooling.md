# Tooling

The commands this repo has, what each is for, and when to run it. The `Makefile` is the entry point
(`make` lists every target, like `shikaly-backend`'s); each check target wraps an npm script in
`package.json`. This file is the command reference linked from the README. A new npm script someone
will run by hand gets a `make` target with a `## description` (the help regex allows letters, digits,
`_` and `-` in target names).

The checks (`lint`, `typecheck`, `test*`) run in the dev container via `docker compose exec web`;
`test-e2e` runs on the host (Playwright's Chromium doesn't run on the Alpine image), and so do
`api-types` / `api-coverage` (they read the sibling `shikaly-backend` checkout, which isn't mounted).

**Env in Docker:** don't add `env_file` to the base `docker-compose.yml`. In dev, `next dev` reads
the bind-mounted `.env` and reloads it on save; a copy injected at container creation would shadow
every later edit, since Next never overrides a variable already in the process env. Servers load
it in `docker-compose.prod.yml`, and `NEXT_PUBLIC_*` are build args compiled into the image — a
change needs `make deploy` (rebuild), and `up-prod` force-recreates so a restart re-reads `.env`.

## Lockfile

`package-lock.json` is the only lockfile (CI and the Dockerfile run `npm ci`); never commit
`pnpm-lock.yaml` or `yarn.lock`. After changing `package.json` run `npm install --package-lock-only`.

## Checks

| Command (`make` / npm) | Run it |
|---|---|
| `make lint` / `npm run lint` | Before every commit; CI's first job |
| `make typecheck` / `npx next typegen && npx tsc --noEmit -p .` | Before every commit. `typegen` writes the route types (`LayoutProps`, `PageProps`) — without it a fresh checkout reports false `tsc` errors |
| `make test-architecture` / `npm run test:architecture` | Whenever you add or move a component, hook, service or folder (see `testing.md`) |
| `make test-unit` / `npm run test:unit` | Whenever you touch pure logic |
| `make test-e2e` / `npm run test:e2e` | Whenever you change a user-facing flow |
| `npm run build` | Before pushing — catches server/client boundary and route errors `tsc` doesn't |

`make check` runs lint, the type check and both non-browser suites.

## Backend API tooling

Both scripts read the backend's OpenAPI export: `--spec <path>` (from the shell's directory), else
`API_JSON_PATH` from `.env` (relative to the repo root), else
`../shikaly-backend/contracts/openapi/shikaly-api.json`. The npm scripts load `.env` with Node's
`--env-file-if-exists`; the lookup lives in `scripts/api-spec-path.mjs`. They need Node 22.18+,
which runs `lib/api-endpoints.ts` directly.

**`npm run api:types`** (`scripts/api-types.mjs`) — runs `openapi-typescript` over the spec in
memory and writes the result, in `naming.md`'s style, into the `// <api:types>` regions of the
`interface/<group>.interface.ts` files that have them (no separate generated files). Groups come from
each operation's operationId (`RESOURCE_GROUPS` / `MODULE_GROUPS`); add a row there when the backend
adds a resource that belongs to a different group than its module's default. It works like a sync
and prints what it did, file by file:

- **updated / unchanged** — a group file with markers gets its region rewritten to match the spec.
- **created** — a group the spec has but `interface/` doesn't (a new backend module, named after the
  module unless `MODULE_GROUPS` says otherwise) gets a new `<group>.interface.ts` with a filled
  region, added to the `interface/index.ts` barrel.
- **not synced** — an older group file without markers is left alone and listed; its types are
  still hand-written.

A bare region never redeclares a name another interface file exports by hand, so the barrel can't
end up exporting it twice. `-- --check` exits 1 when a region differs from what it would write, or a
group file is missing. It also exits 1 when a region needs a type
from a group that doesn't provide it, naming the file to add markers to. How to use the regions is
in `data-fetching.md` ("Type new endpoints from the spec").

**`npm run api:coverage`** (`scripts/api-coverage.mjs`) — reads every
`Axios.<method>(X_ENDPOINTS.key, …)` in `services/` with the TypeScript compiler, resolves the path
from `lib/api-endpoints.ts`, and compares with the spec. Exits 1 on a call to a method + path the
spec doesn't have, or a query param in a call's `params` type the endpoint doesn't document. Also
lists calls it couldn't resolve (an aliased or hardcoded URL — use the full `X_ENDPOINTS` name),
operations in `NOT_FOR_WEB` (never called from here, with why), and operations nothing calls yet.
`SPEC_GAPS` records params the backend reads outside a FormRequest, which the spec can't show.
It can't see a missing `per_page` or a response that doesn't match its schema — see
`data-fetching.md`'s "Paginated lists".

**Gotcha: `api:types` only finds its markers in LF files.** Its region regex matches `
`, so on a
Windows checkout with CRLF line endings it reports every group as "not synced (no `<api:types>`
markers)" and writes nothing — and `--check` passes vacuously. Convert the interface file to LF
(`sed -i 's/
$//' interface/<group>.interface.ts`) before running it; git normalizes it back on
commit. Every opening marker also needs its closing `// </api:types>` (`payments.interface.ts` once
lacked it and was silently never regenerated, leaving stale query params behind).

**After pulling a backend change:** `make api-types`, then `make api-coverage`, then the type
check. Fix what they report in the same commit as the regenerated types. Remove a `SPEC_GAPS` or
`NOT_FOR_WEB` entry as soon as the backend makes it unnecessary.

## Generated regions

The code between `// <api:types>` and `// </api:types>` in an `interface/` file is written by
`api:types` only — never edit it; change the spec (or the marker's name list) and regenerate.
Everything outside the markers is hand-written and left alone.

## Other scripts

- `scripts/setup-branch-protection.sh <owner>/<repo>` — applies the required branch protection to
  `develop`, `staging` and `main`. Run once, by an admin, with `gh` authenticated.
