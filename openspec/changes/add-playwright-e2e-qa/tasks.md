# Tasks

## 1. Playwright and isolated test database foundation

- [x] 1.1 Add `scripts/prepare-e2e-db.ts` plus `test:e2e:prepare` script and `E2E_DATABASE_URL` documentation in `.env.example`; verify the script creates/migrates/seeds `nsusource_test`, refuses a non-`_test` database URL with a clear error, and leaves the dev database unchanged.
- [x] 1.2 Add `playwright.config.ts` with desktop/mobile Chromium projects, dedicated port 3100 web server passing the test `DATABASE_URL` and empty `ANTHROPIC_API_KEY`, traces/screenshots/video on failure, and HTML report; verify `pnpm exec playwright test --list` loads the config and discovers specs once added.
- [x] 1.3 Add shared E2E helpers/fixtures (base URLs, unique test data builders, role login helper/storage-state setup) under `tests/e2e/support/`; verify the helper opens both buyer and supplier dashboards with seeded demo accounts.
- [x] 1.4 Add a public smoke spec (`tests/e2e/smoke.spec.ts`) and update `README.md`/`package.json` with browser install and all E2E commands (`test:e2e`, `test:e2e:prepare`, `test:e2e:headed`, `test:e2e:ui`); verify the documented smoke command passes against the prepared test database.

## 2. Authentication, registration, and role authorization

- [x] 2.1 Add `tests/e2e/auth.spec.ts` covering demo buyer/supplier login, invalid credentials error, unauthenticated protected-route redirect with return path, and sign-out; verify `pnpm exec playwright test tests/e2e/auth.spec.ts` passes.
- [x] 2.2 Add `tests/e2e/register.spec.ts` covering valid buyer registration, valid supplier registration, and invalid/duplicate registration validation with unique emails; verify the spec passes and newly registered accounts reach the correct dashboard.
- [x] 2.3 Add `tests/e2e/authorization.spec.ts` covering buyer blocked from supplier routes and supplier blocked from buyer routes with redirects and no leaked cross-role data; verify the spec passes.

## 3. Public discovery and internationalization

- [x] 3.1 Add `tests/e2e/discovery.spec.ts` covering landing, supplier directory, product directory, supplier detail, category/search filters, and the localized not-found page for an unknown route; verify the spec passes.
- [x] 3.2 Add `tests/e2e/i18n.spec.ts` covering English-to-Indonesian language switching and preference persistence across navigation/reload; verify the spec passes.

## 4. Core buyer and supplier workflows

- [x] 4.1 Add `tests/e2e/buyer-workflow.spec.ts` covering saving/removing a supplier, RFQ validation errors, and creating/submitting an RFQ that appears in the buyer list and detail page; verify the spec passes.
- [x] 4.2 Add `tests/e2e/supplier-workflow.spec.ts` covering the demo supplier's incoming RFQ inbox, RFQ detail, quotation submission, and buyer visibility of the submitted quotation; verify the spec passes.

## 5. AI Sourcing Agent, responsive states, and full-suite verification

- [ ] 5.1 Add `tests/e2e/agent.spec.ts` covering offline-mode agent labeling, a complete sample brief with a dynamically computed future delivery date, match display, and human approval creating an RFQ without external AI calls; verify the spec passes.
- [ ] 5.2 Add `tests/e2e/responsive.spec.ts` (mobile viewport smoke for navigation/content visibility) and loading/error-state smoke assertions; verify the mobile project passes.
- [ ] 5.3 Run full verification (`pnpm test:e2e`, `pnpm typecheck`, `pnpm lint`, `pnpm i18n:check`); verify all pass and record any product defects found separately instead of silently expanding this change.

## Workflow follow-up

- Archive this OpenSpec change after the E2E suite is reviewed and green.
