# CI (`web-ci.yml`)

Four stages, each gated on the previous one passing:

1. **`lint`, `typecheck`** — cheapest checks, run in parallel first, so a broken lint or type
   error fails fast without wasting time on a build or test run.
2. **`build`, `test`** — gated on stage 1, run in parallel with each other. `build` runs `npm run
   build` directly (no Docker) for fast feedback. `test` runs `npm run test:unit`, then installs
   Chromium, then `npm run test:e2e` — both in one job, not two, so unit failures are visible
   before paying for a browser install.
3. **`build-and-scan`** — gated on stage 2. Builds the real production Docker image, scans it with
   Trivy (report-only on HIGH/CRITICAL, hard-fails only on fixable CRITICAL — see `.trivyignore`
   for CVEs that are fixable upstream but not reachable through how this app runs), smoke-tests it.
4. **`deploy-dev` / `deploy-staging` / `deploy-prod`** — gated on stage 3, push-events only, one
   per target branch (`develop`/`staging`/`main`). Each deploy job checks *all* the secrets it
   needs (`SSH_HOST`, `SSH_USER`, `SSH_PASSWORD`, plus that environment's `*_APP_PATH`/`*_APP_URL`)
   before attempting anything — if any are missing, the deploy and verify steps are skipped
   cleanly rather than failing partway through. Auth is username/password (`SSH_PASSWORD`), not a
   private key.

`ci-status` is the single required status check branch protection points at; it depends on every
stage-1/2/3 job and fails if any of them failed or were cancelled. Deploy jobs deliberately don't
feed into it — they only run post-merge on push, too late to gate the merge that triggered them.

## Related

- `testing.md` — what `test:unit`/`test:e2e` actually run.
