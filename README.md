# shikaly-web

The Shikaly web app (PWA & store management dashboard) by BetaForge Labs. It talks to the Laravel API in
[`shikaly-backend`](../shikaly-backend).

Built on Next.js (App Router), TanStack Query, TanStack Table, nuqs, Zustand and Tailwind.

> This Next.js version has breaking changes from what you may know — read the relevant guide in
> `node_modules/next/dist/docs/` before writing code (see `AGENTS.md`).

## Getting started

Requirements: Docker with Compose v2, and `make`. Node.js **22.18+** on the host too if you'll run
the e2e tests or the API sync (CI uses Node 22).

```bash
cp .env.example .env    # then fill in the values below
make up                 # dev server in Docker — http://localhost:3000
make                    # list every command
```

| Variable | What it's for |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | The backend API, e.g. `http://localhost:8000/api` for a local `shikaly-backend` |
| `NEXT_PUBLIC_SITE_URL` | This app's public URL (canonical links, sitemap) |
| `API_JSON_PATH` | The backend's OpenAPI export, read by `make api-types` / `make api-coverage` (default `../shikaly-backend/contracts/openapi/shikaly-api.json`) |
| `WEB_PORT` | Host port for `make up` (default 3000) |
| `COMPOSE_PROJECT_NAME` | Servers only — keeps each checkout's containers apart |

**Changing `.env`:** locally, just save it — `next dev` reloads it (the container reads the
mounted file; nothing is copied in at startup). On a server, `NEXT_PUBLIC_*` are compiled into the
image, so run `make deploy` to rebuild; restarting isn't enough.

Deploying to the VM is in [`SHIKALY_WEB_NEW_VM_SETUP.md`](SHIKALY_WEB_NEW_VM_SETUP.md) and
[`docs/DEVOPS_SETUP.md`](docs/DEVOPS_SETUP.md). Without Docker: `npm ci && npm run dev`.

## Commands

`make` with no target lists every command. For the command reference, when to run each check, and
backend API tooling, see [`.ai/rules/tooling.md`](.ai/rules/tooling.md). Start the dev server with
`make up`; browser e2e and API sync commands run on the host.

## Folder structure

| Folder | Holds |
|---|---|
| `app/` | Route files only: `page.tsx`, `layout.tsx`, `loading.tsx`, … Pages are server components that render one route container |
| `components/` | UI. `dashboard/` holds route containers (the only components that run writes) and the pure components they pass props to; `tables/` is the shared table engine and column factories; `ui/` is the design-system primitives |
| `hooks/` | `use-<group>.ts` query/mutation hooks per API group, `use-<area>-actions.ts` route action hooks, and shared hooks (`use-filters`, `use-debounce`, …) |
| `services/` | `<group>.service.ts` — one function per endpoint, returning unwrapped data |
| `interface/` | `<group>.interface.ts` types per API group (barrel: `index.ts`); the part between `// <api:types>` markers is generated from the spec |
| `lib/` | Endpoint catalog, query keys, stores, pagination helpers, validators |
| `utils/` | The Axios client and runtime config |
| `providers/` | App-wide React providers (Query, theme) |
| `scripts/` | Repo tooling (`api:types`, `api:coverage`, branch protection) |
| `tests/` | `architecture/`, `unit/`, `e2e/` |
| `public/` | Static assets |

## Conventions

The settled rules live in [`.ai/rules/`](.ai/rules/index.md) — read the ones for the paths you're
touching before you change them. The short version:

- **Pages are pure.** `app/**/page.tsx` renders a route container; nothing else lives in `app/`.
- **Writes happen in route containers.** Only a route container calls a mutation or a route
  action hook; everything below it takes data and callbacks as props. Query containers may read.
- **Table state lives in the URL.** Search, filters and page go through `useTableUrlState`, so a
  reload or a shared link comes back to the same view; backend-filtered tables use its `param`
  fields and `server` mode.
- **API types come from the spec.** New request/response/params types are generated into the
  group's `.interface.ts` by `npm run api:types`, not typed by hand.
- **UI primitives are mandatory.** Never use raw `<button>`, `<input>`, `<select>`, or custom modal overlays when a component exists under `components/ui/`. Read [`.ai/rules/ui.md`](.ai/rules/ui.md).

The architecture tests enforce the first two.
