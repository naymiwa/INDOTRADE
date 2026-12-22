# NusaSource

**Discover Indonesia. Source with Confidence.**

NusaSource is a B2B sourcing platform that helps international buyers discover, evaluate and contact suppliers from across Indonesia.

> Work in progress for PADECO 2026 (Vibe Coding, Theme 01: Productivity & Social Business).
> Full documentation — team, program flow, architecture and run guide — is added in the final phase.

## Quick start (local)

```bash
pnpm install
cp .env.example .env          # set DATABASE_URL
pnpm db:deploy                # apply migrations
pnpm db:seed                  # load demo data
pnpm dev                      # http://localhost:3000
```

Demo accounts: `buyer@demo.nusasource.test` and `supplier@demo.nusasource.test`, password `Demo2026!`.

### Admin (document review)

An admin checks the documents suppliers upload and marks each one as reviewed, verified (the source is required) or rejected (the reason is required). Private documents stay private: an admin cannot see them. Admin accounts cannot be registered in the app. Create one, or reset its password, from a terminal:

```bash
ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="at least 12 characters" pnpm admin:create
```

## Testing (Playwright E2E)

E2E tests use Playwright against an isolated PostgreSQL test database (`nsusource_test` by default), reset and seeded before every run. The test server runs on `127.0.0.1:3100` with its own `.next-e2e` output directory, so it can run alongside `pnpm dev` on port 3000.

Prerequisites:
- PostgreSQL reachable (for the local Docker setup: `docker start nsusource-postgres`).
- Install the Chromium browser binary once per machine:

```bash
pnpm exec playwright install chromium
# on a fresh Linux/CI machine without browser system libraries:
# pnpm exec playwright install --with-deps chromium
```

Commands:

```bash
pnpm test:e2e:prepare                  # create/reset nsusource_test, apply migrations, seed demo data
pnpm test:e2e                          # prepare DB + run all Playwright tests headless
pnpm test:e2e tests/e2e/smoke.spec.ts  # prepare DB + run a single spec
pnpm test:e2e:headed                   # prepare DB + run in a headed browser
pnpm test:e2e:ui                       # prepare DB + open Playwright UI mode
```

Optional environment overrides (see `.env.example`):
- `E2E_DATABASE_URL`: dedicated test database URL; its database name **must end with `_test`** (the prepare script refuses any other database).
- `E2E_PORT`: test server port (default `3100`).
- `E2E_SLOW_MO`: per-action browser delay in milliseconds (default `150`; set `0` for full speed).

Failure artifacts are written to `test-results/` (traces, screenshots, video) and the HTML report to `playwright-report/` (`pnpm exec playwright show-report` to open it). The suite runs with empty `GEMINI_API_KEY`, `GOOGLE_API_KEY`, `ANTHROPIC_API_KEY`, `XAI_API_KEY` and `GROK_API_KEY`, so the AI Sourcing Agent is always tested in offline mode.
