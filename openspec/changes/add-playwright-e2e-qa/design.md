# Design

## Context

See `proposal.md` for motivation. Current constraints discovered from the repository after pulling `origin/dev`:

- Next.js 16 App Router with `[locale]` routes, `next-intl`, server actions, Prisma 7 + PostgreSQL, and an existing local Docker Postgres (`localhost:5435`).
- `dev` now includes Phase 7 (AI Sourcing Agent) with a deterministic rule-based provider that runs when `ANTHROPIC_API_KEY` is empty; provider behavior is visible in the UI as offline mode.
- Demo seed is idempotent for its current demo domain: `buyer@demo.nusasource.test` and `supplier@demo.nusasource.test` / `Demo2026!`, plus 18 suppliers, 34 products, 6 RFQs and quotations.
- Session auth uses the `nusasource_session` cookie; protected `/buyer/*` and `/supplier/*` routes redirect guests to locale-prefixed login, and role guards redirect users to their own dashboard.
- `@playwright/test` is already in `devDependencies` and `test:e2e` exists, but there is no Playwright config, no tests, and no browser install documented.

## Goals / Non-Goals

**Goals:**
- A runnable Playwright E2E foundation covering the Phase 8 QA areas against a dedicated, freshly seeded test database.
- Deterministic tests with no external network/AI dependency and repeatable local/headless execution.
- Reusable auth/setup helpers and readable reports/traces on failure.

**Non-Goals:**
- Vitest unit/component tests and coverage tooling in this change (follow-up once the E2E foundation is stable).
- CI provider workflow files (GitHub Actions etc.); the suite is only CI-ready by command/headless behavior.
- Fixing product bugs discovered by the suite inside this same change; record them and address separately unless a test is blocked.
- Testing real Anthropic API responses or paid external services.

## Decisions

1. **Playwright Test + TypeScript, Chromium first, desktop + mobile projects.**
   - `tests/e2e/**/*.spec.ts` split by feature area (`auth`, `authorization`, `discovery-i18n`, `buyer-workflow`, `supplier-workflow`, `agent`, `responsive-errors`).
   - Projects: `chromium-desktop` at 1280×800 and `chromium-mobile` (Pixel 7 viewport) for responsive smoke coverage.
   - Use accessible locators (`getByRole`, `getByLabel`, `getByText`) from `src/messages/en.json`; add no CSS/test-id hooks unless a control is genuinely ambiguous.
   - Alternative: one mobile project for all tests (slower/noisy); keep mobile restricted to responsive smoke tags.

2. **App server on a dedicated E2E port with Playwright `webServer`.**
   - Start Next dev server on `127.0.0.1:3100` (overridable via `E2E_PORT`) so it does not clash with the developer's `pnpm dev` on 3000.
   - `reuseExistingServer: false` (always start a fresh server) with startup timeout ~120s to absorb first compilation; baseURL `http://127.0.0.1:3100`.
   - Pass test-only env to the server: `DATABASE_URL` = test DB URL, `ANTHROPIC_API_KEY=""`, `NEXT_PUBLIC_APP_URL` = baseURL.
   - Alternative: `next build && next start` is more production-accurate but much slower for this small competition project; dev server is acceptable for this E2E layer.

3. **Dedicated PostgreSQL test database with an explicit safety guard.**
   - Default `E2E_DATABASE_URL="postgresql://nsusource:nsusource@localhost:5435/nsusource_test?schema=public"`, overridable by env.
   - Preparation script (`scripts/prepare-e2e-db.ts`, run via `tsx`) connects with `pg`, verifies the target database name is clearly a test DB (e.g. ends with `_test`), ensures it exists (connecting to the maintenance `postgres` DB if needed), drops/recreates the `public` schema, then runs `prisma migrate deploy` and `tsx prisma/seed.ts` with `DATABASE_URL` pointing at the test DB.
   - Refuse to run if the URL does not match the test-database guard; this avoids `prisma migrate reset`-style accidental damage to the development database.
   - Prep runs before Playwright via the `test:e2e` script (`pnpm test:e2e:prepare && playwright test`) and is also exposed as its own script.
   - Alternative: reuse dev database (rejected: tests mutate data and could destroy developer work); testcontainers (rejected: slower, Docker-in-Docker friction in CI; existing Postgres is already a dependency).

4. **Deterministic AI-offline behavior.**
   - Force `ANTHROPIC_API_KEY=""` in the web server env so the agent always uses the offline parser.
   - Test input includes quantity, destination country, and a dynamically computed future ISO date, ensuring the brief is complete enough to approve and send; this avoids date/clock drift over time.
   - Assert the offline mode badge and the human-approval path; do not call external APIs.

5. **Test data isolation.**
   - Run workers serially (`workers: 1`) for now because all flows share one seeded database and the agent has a per-buyer hourly rate limit.
   - Mutating tests create unique accounts/RFQs with timestamp-random suffixes; seeded demo accounts are used for stable read-only login and seeded workflow checks.
   - A fresh test DB is prepared once per run; tests that mutate seeded state are ordered/independent enough to be rerun after preparation.

6. **Auth strategy.**
   - Reusable login helper driven through the real login UI (covering the login flow as part of coverage) or saved storage states created in a setup project for buyer and supplier roles; logout/invalid-credentials/registration tests use fresh contexts.
   - Use storage-state files under `test-results/`/Playwright auth dir (gitignored) and create them after DB prep.

7. **Reports and failure artifacts.**
   - `trace: "on-first-retry"`, `screenshot: "only-on-failure"`, `video: "retain-on-failure"`, HTML report (`playwright-report/`, already gitignored), list reporter in terminal.
   - `retries: process.env.CI ? 1 : 0`.

8. **Scripts and docs.**
   - Scripts: `test:e2e:prepare`, `test:e2e`, `test:e2e:headed`, `test:e2e:ui`.
   - README QA section documents Docker Postgres prerequisite, browser install (`pnpm exec playwright install --with-deps chromium`), test DB URL override, commands, and failure artifacts.
   - `.env.example` documents optional `E2E_DATABASE_URL` alongside `DATABASE_URL`.

## Risks / Trade-offs

- [Shared seeded DB can leak state between tests] → serial workers, fresh DB reset per run, unique suffix data for mutating flows, seeded data treated as stable fixtures.
- [Cold Next dev compilation causes first-test timeout/flakiness] → generous webServer timeout, test timeout, and CI retry of 1.
- [Localized UI copy changes break text locators] → prefer role/label locators and centralize repeated navigation helpers; keep assertions on stable accessible roles and visible semantic content.
- [Dropping schemas could hit wrong DB if env is misconfigured] → hard guard requiring a `_test` database name plus explicit `E2E_DATABASE_URL`/derived URL only.
- [Tests mutate demo seeded RFQ state so reruns without prep fail] → `test:e2e` always runs prep first; document `test:e2e:prepare` for direct Playwright invocations.
- [Date-sensitive AI parser inputs can expire] → compute future delivery date dynamically in the test.

## Migration Plan

Additive tooling only: add config/helpers/tests/script/docs, wire scripts in `package.json`, and rely on an isolated disposable test database. Rollback is removing the new files and reverting `package.json`, `.env.example`, and `README.md`. No production schema or data migration is involved.
