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
`.env.example` documents every variable. Each checkout on the server (Dev,
Staging, Prod) keeps its own `.env` on disk (never committed, never passed
through CI). CI never sees this file, since deploys only SSH in and run
`make deploy`, which reads the server's own `.env`.

## 5. Branching strategy

```
feature/*  →  develop  →  staging  →  main
```

- `feature/*` — one branch per unit of work, branched from `develop`.
- `develop` — protected. No direct pushes. PR + 1 approval + passing CI required.
- `staging` — protected. Only receives PRs from `develop` once it's been
  verified in the Development environment. PR + 1 approval + passing CI required.
- `main` — protected. Only receives PRs from `staging` once it's been
  verified there. PR + 1 approval + passing CI required. Merging queues a
  Production deploy automatically (see §9).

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
6. Merge — this triggers the CI pipeline's deploy stage, which deploys to
   the Development environment automatically (no manual approval gate).
7. Once verified in Dev, open a second PR: `develop` → `staging`.
8. Same CI + approval requirements apply; merging queues a Staging deploy,
   which ships automatically once CI passes.
9. Once verified in Staging, open a third PR: `staging` → `main`.
10. Same CI + approval requirements apply; merging queues a Production
    deploy, which also ships automatically once CI passes.

## 7. CI pipeline

Defined in `.github/workflows/web-ci.yml`, runs on every PR/push to
`develop`, `staging`, `main`. It's a staged pipeline:

```mermaid
flowchart TD
    lint["lint<br/>(ESLint)"]
    typecheck["typecheck<br/>(tsc --noEmit)"]

    build["build-and-scan<br/>build production image once<br/>Trivy scan (blocks on CRITICAL)<br/>smoke-test the running container"]

    gate{{"ci-status<br/>required status check"}}

    deployDev["deploy-dev<br/>(develop, automatic)<br/>SSH: git pull + make deploy<br/>curl live /"]
    deployStaging["deploy-staging<br/>(staging, automatic)<br/>SSH: git pull + make deploy<br/>curl live /"]
    deployProd["deploy-prod<br/>(main, automatic)<br/>SSH: git pull + make deploy<br/>curl live /"]

    lint --> build
    typecheck --> build
    build --> gate

    gate -->|"push to develop/staging/main only<br/>(never on PRs)"| deployDev
    gate -->|"push to develop/staging/main only<br/>(never on PRs)"| deployStaging
    gate -->|"push to develop/staging/main only<br/>(never on PRs)"| deployProd
```

Deploys don't go through a registry — `deploy-dev`/`deploy-staging`/`deploy-prod`
SSH straight into the target server, `git reset --hard` to the merged
commit, then run `make deploy` (build the `production` target, restart the
stack) there, so the server always builds the exact merged commit from
source. All three run automatically on push — there's no manual approval
gate on any of them.

Dev, Staging, and Prod currently run on the same physical server as
shikaly-backend, each as its own checkout — all three jobs share the same
`SSH_HOST`/`SSH_USER`/`SSH_PRIVATE_KEY` secrets, but this repo needs its
own copies of those secrets even though it's the same box, since GitHub
secrets are per-repo. Only the checkout path (`{DEV,STAGING,PROD}_APP_PATH`)
and public hostname (`{DEV,STAGING,PROD}_APP_URL`) differ per environment.

Deploy jobs are deliberately excluded from `ci-status`'s dependency list —
they only run post-merge on push events, which is too late to gate the
merge that triggered them; they verify the already-merged commit instead.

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
7. Cloudflare DNS record pointing to VM IP (initially DNS only), issue SSL with `sudo certbot --nginx -d web.shikaly.com`, then enable Cloudflare Full (strict) proxying.
8. Reuse existing deployment SSH key: Add GitHub Actions secrets on this repo (`SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `DEV_APP_PATH`, `DEV_APP_URL`).

## 9. Development deployment process

- Reaches Next.js via Host Nginx reverse proxy to `127.0.0.1:3001:3000` (app container binds strictly to localhost).
- Deploy is triggered by the `deploy-dev` CI job on every push to `develop` that passes CI — fully automatic, no manual approval gate.
- It SSHes into the shared server using the SSH private key, obtains a GitHub App installation token (`sudo /usr/local/bin/github-app-token`), fetches `origin/develop`, runs `git reset --hard origin/develop`, and executes `make deploy`.
- Single `web` container — deploys briefly interrupt traffic.

## 10. Staging deployment process

- Same model as Dev, in its own checkout on the same server, with:
  - Deploys only from the `staging` branch, automatically on every push that passes CI.
  - `staging` only ever receives merges from `develop` via PR.
  - Its own `.env`, `COMPOSE_PROJECT_NAME`, port binding, and Nginx vhost.

## 11. Production deployment process

- Same model as Dev/Staging, in its own checkout on the same server, with:
  - Deploys only from the `main` branch, automatically on every push that passes CI.
  - `main` only ever receives merges from `staging` via PR.
  - Its own `.env`, `COMPOSE_PROJECT_NAME`, port binding, and Nginx vhost.

## 12. Viewing logs

- **On the server:** `make logs-prod` (tails the `web` container).
- **Compose logs:** `docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f --tail=100`

## 13. Rollback procedure

Dev/Staging/Production deploy straight from source (no registry, no immutable image tags) — a rollback means checking out a previous commit and re-running the same deploy:

1. Find the last known-good commit SHA on the relevant branch.
2. On the server: `git reset --hard <sha>` inside the app path, then `make deploy` — this rebuilds the `production` image and restarts the stack from that commit.

## 14. Maintaining this setup

- Everything that defines the infrastructure is in this repo: `Dockerfile`, `docker-compose.yml`, `docker-compose.override.yml`, `docker-compose.prod.yml`, `Makefile`, `.github/workflows/`, `scripts/setup-branch-protection.sh`.
- The server-side deployment runbook is documented in `SHIKALY_WEB_NEW_VM_SETUP.md`.
- To onboard a new engineer to maintain this: give them SSH access to the server, GitHub repo access, and this document.
