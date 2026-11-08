# Rules Index

Maps file globs to the rule files that govern them. Read every rule file whose glob covers the
path(s) you are about to touch before writing or editing code.

| Glob | Rule file |
|---|---|
| `app/**`, `components/**` (UI markup & styling) | `ui.md` |
| `app/**`, `components/**`, `hooks/**`, `interface/**` | `architecture.md`, `naming.md` (and `data-fetching.md` / `tooling.md` for an `interface/` file with `// <api:types>` markers) |
| `services/**`, `lib/query-keys.ts`, `hooks/use-*.ts` | `data-fetching.md` |
| `lib/auth-store.ts`, `lib/scope-store.ts`, `lib/local-storage.ts`, `hooks/use-local-storage.ts` | `state-and-storage.md` |
| `lib/authorization.ts`, `lib/navigation.ts`, `hooks/use-auth.ts`, `hooks/use-authorization.ts`, `components/layout/access-denied.tsx`, `components/layout/require-permission.tsx` | `authorization.md` |
| `tests/**`, `playwright*.config.ts` | `testing.md` |
| `scripts/**`, `package.json`, `Makefile`, `docker-compose*.yml`, `Dockerfile`, `.env.example`, `eslint.config.mjs`, `README.md` | `tooling.md` |
| `.github/workflows/**` | `ci.md` |
| `public/**`, `utils/config.ts`, `lib/utils.ts`, `lib/status-variant.ts`, `lib/constants.ts` | `constants.md` |
| `app/layout.tsx`, `app/**/layout.tsx`, `app/**/page.tsx`, `app/robots.ts`, `app/sitemap.ts` | `seo.md` |
| `lib/**`, `utils/**` (anything not covered above) | `architecture.md` |

Also run `grep -rin '<keyword>' .ai/rules` for anything a glob match alone would miss.

`changes.md` isn't tied to a path — read it whenever you're about to change anything
already-settled (behavior, a test, a documented rule, a shared component's props, ...), regardless
of which glob above applies.

`tooling.md` lists every command (checks, API types and coverage) and when to run it — read it
before committing, and after pulling a backend change.

`constants.md` also applies whenever you're about to introduce a magic value, a new env var, or an
image/font asset, regardless of which file that happens in.
