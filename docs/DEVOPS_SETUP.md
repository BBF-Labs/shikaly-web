# DevOps Setup

## 1. Required local software

- Docker + Docker Compose v2 (`docker compose version`)
- Node.js 22+ and npm, only if you want to run things outside Docker
- `gh` (GitHub CLI), authenticated, for branch protection setup

## 2. Clone and configure

```bash
git clone git@github.com:sirateqgh/shikaly-web.git
cd shikaly-web
cp .env.example .env
```

## 3. Start the local environment

```bash
make up        # `make` lists every command
```

`make up` runs `docker compose up -d`, which auto-loads `docker-compose.override.yml`
alongside the base `docker-compose.yml` — that's what adds the bind mount, the `dev`
build target, and the published port. Visit http://localhost:3000 (or `WEB_PORT`).

## 4. Environment variables

All local env vars live in `.env` (never committed — see `.gitignore`). Locally the
container reads the bind-mounted `.env` through `next dev`, which reloads it on save; it is
deliberately not injected with `env_file`, because a copy frozen at container creation would
shadow every later edit. On a server `docker-compose.prod.yml` loads it with `env_file`, and
`NEXT_PUBLIC_*` are compiled into the image at build time — change one, then `make deploy`.
`.env.example` documents every variable. Each Coolify application (staging,
production) keeps its own environment variables in Coolify (never committed,
never passed through CI). CI never sees them, since GitHub Actions doesn't
deploy — Coolify does (see §7).

## 5. Branching strategy

```
feature/* or fix/*  →  develop  →  main
```

- `feature/*` / `fix/*` — one branch per unit of work, branched from `develop`.
- `develop` — protected. No direct pushes. PR + 1 approval + passing CI required.
  Coolify deploys every push to staging (https://staging.shikaly.app, see §9).
- `main` — protected. Only receives PRs from `develop` once it's been
  verified on staging. PR + 1 approval + passing CI required. Coolify deploys
  every push to production (https://shikaly.app, see §10).

There is no `staging` branch — staging is the `develop` deployment.

Branch protection is applied via `scripts/setup-branch-protection.sh`
(run once, requires repo admin + `gh auth login`).

## 6. Pull Request process

1. Branch off `develop`: `git checkout -b feature/short-description`.
2. Push and open a PR into `develop`.
3. `.github/CODEOWNERS` routes review requests: general changes go to
   `@BBF-Labs/frontend`, infra-sensitive paths (`Dockerfile`,
   `docker-compose*.yml`, `Makefile`, `.github/workflows/`, `scripts/`) go
   to `@BBF-Labs/devops`. This is informational until the referenced
   GitHub teams exist — see note in `scripts/setup-branch-protection.sh`.
4. CI (`Web CI` workflow) runs automatically.
5. At least 1 approval required; all required checks must pass.
6. Merge — Coolify picks up the push to `develop` and deploys staging
   (https://staging.shikaly.app) automatically.
7. Once verified on staging, open a second PR: `develop` → `main`.
8. Same CI + approval requirements apply; merging makes Coolify deploy
   production (https://shikaly.app).

## 7. CI pipeline

Defined in `.github/workflows/web-ci.yml`, runs on every PR/push to
`develop` and `main`. It's a staged pipeline:

```mermaid
flowchart TD
    lint["lint<br/>(ESLint)"]
    typecheck["typecheck<br/>(tsc --noEmit)"]

    build["build-and-scan<br/>build production image once<br/>Trivy scan (blocks on CRITICAL)<br/>smoke-test the running container"]

    gate{{"ci-status<br/>required status check"}}

    lint --> build
    typecheck --> build
    build --> gate
```

GitHub Actions doesn't deploy. Coolify deploys through its GitHub App:

| Branch    | Environment | Web                          | API                              |
|-----------|-------------|------------------------------|----------------------------------|
| `main`    | production  | https://shikaly.app          | https://api.shikaly.app          |
| `develop` | staging     | https://staging.shikaly.app  | https://staging-api.shikaly.app  |

The workflow still contains the legacy SSH jobs (`deploy-dev`,
`deploy-staging`, `deploy-prod`), but each checks for its `SSH_*` /
`*_APP_PATH` / `*_APP_URL` secrets first and this repo has none, so they
skip. `deploy-staging` can't trigger at all now that there's no `staging`
branch.

There's no test stage yet — this project has no test framework configured.
Add one (`vitest`/`@testing-library/react` are the usual Next.js fit) and
wire a `test` job in between `lint`/`typecheck` and `build-and-scan` once
there's meaningful coverage to run.

## 8. One-time server/GitHub bootstrap

See `SHIKALY_WEB_NEW_VM_SETUP.md` for the complete, step-by-step runbook for deploying
on the existing Shikaly VM.

Dev, Staging, and Production share the server with `shikaly-backend`, each as its own
checkout (e.g. `/var/www/shikaly-web`). Someone with server access + repo admin access
runs this once for each checkout:

1. Add `sirateqgh/shikaly-web` to the existing GitHub App ("Shikaly Deploy").
2. Clone the repo using a GitHub App installation token generated via `sudo /usr/local/bin/github-app-token`.
3. `cp .env.example .env` and fill it in (with `COMPOSE_PROJECT_NAME=shikaly-web`, `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_SITE_URL`).
4. Validate compose: `docker compose -f docker-compose.yml -f docker-compose.prod.yml config`.
5. Deploy: `make deploy`.
6. Configure Host Nginx site (e.g. `/etc/nginx/sites-available/shikaly-web`) proxying to `http://127.0.0.1:3001` and reload Nginx.
7. Cloudflare DNS record pointing to VM IP (initially DNS only), issue SSL with `sudo certbot --nginx -d shikaly.app`, then enable Cloudflare Full (strict) proxying.
8. No GitHub Actions deploy secrets are needed — staging and production deploy through Coolify (see §7).

## 9. Staging deployment process

- Coolify deploys the `develop` branch to https://staging.shikaly.app (API: https://staging-api.shikaly.app) on every push, via its GitHub App.
- Its environment variables live in the Coolify application, not in the repo.

## 10. Production deployment process

- Coolify deploys the `main` branch to https://shikaly.app (API: https://api.shikaly.app) on every push, via its GitHub App.
- `main` only ever receives merges from `develop` via PR.
- Its environment variables live in the Coolify application, not in the repo.

## 11. Viewing logs

- **On the server:** `make logs-prod` (tails the `web` container).
- **Compose logs:** `docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f --tail=100`

## 12. Rollback procedure

Staging and production deploy straight from source through Coolify (no registry, no immutable image tags) — a rollback means redeploying a previous commit:

1. Find the last known-good commit SHA on the relevant branch (`develop` for staging, `main` for production).
2. Redeploy that commit from the Coolify application, or revert the bad commit on the branch so Coolify deploys the fix.

## 13. Maintaining this setup

- Everything that defines the infrastructure is in this repo: `Dockerfile`, `docker-compose.yml`, `docker-compose.override.yml`, `docker-compose.prod.yml`, `Makefile`, `.github/workflows/`, `scripts/setup-branch-protection.sh`.
- The server-side deployment runbook is documented in `SHIKALY_WEB_NEW_VM_SETUP.md`.
- To onboard a new engineer to maintain this: give them SSH access to the server, GitHub repo access, and this document.
