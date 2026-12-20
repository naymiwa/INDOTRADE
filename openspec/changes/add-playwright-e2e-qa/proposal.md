# Proposal

## Why

Phase 7 is implemented and merged to `dev`, so the current phase in `docs/NusaSource - Development Phases.md` is **Phase 8 — Quality Assurance**: test authentication, role permissions, form validation, database operations, language switching, responsive layouts, error/loading states, and the core buyer/supplier workflows before deployment preparation.

The repository currently has `@playwright/test` installed and a `test:e2e` script, but no Playwright config, no tests, and no documented test-database workflow. As a result, Phase 8 has no repeatable way to verify the product works end to end.

## What Changes

- Add a Playwright E2E test foundation (`playwright.config.*`, test helpers/fixtures, and a `tests/e2e/` suite) covering the Phase 8 quality-assurance areas.
- Configure Playwright to start the app automatically against an isolated PostgreSQL test database, with deterministic demo data and a guaranteed offline-mode AI Sourcing Agent (no real Anthropic calls).
- Add a repeatable test-database preparation command that creates/resets the E2E database, applies Prisma migrations, and seeds demo data before browser tests run.
- Cover these Phase 8 flows:
  - public pages and language switching (EN/ID) with locale persistence;
  - authentication: demo buyer/supplier login, logout, invalid credentials, buyer/supplier registration, validation errors;
  - role-based access and protected-route redirects between buyer and supplier areas;
  - buyer discovery/filtering, saved suppliers, RFQ creation validation, and RFQ submission;
  - supplier RFQ inbox, quotation submission, and document/evidence views;
  - AI Sourcing Agent offline flow with human approval creating a draft RFQ;
  - error/loading states and mobile/responsive smoke checks.
- Add convenient test scripts and README instructions for installing Playwright browsers, preparing the E2E database, and running the suite locally/CI.
- No product-facing behavior, schema, or API changes are required; any product bug found while verifying the suite is recorded separately rather than silently changing scope.

## Capabilities

### New Capabilities

- `quality-assurance`: Repeatable browser-based end-to-end verification of authentication, authorization, core buyer/supplier workflows, i18n, AI offline fallback, responsive layouts, and failure/loading states using Playwright against isolated seeded test data.

### Modified Capabilities

- None.

## Impact

- **Tests/tooling:** new Playwright config, E2E test files, fixtures/helpers, and test-database preparation script.
- **Scripts/docs:** `package.json` test scripts and `README.md` QA instructions; Playwright browser binaries may need installation on each developer machine.
- **Database:** adds/uses a dedicated test database (e.g. `nsusource_test`) separate from the development database; no Prisma schema or migration changes.
- **CI:** the suite is designed to run headlessly in CI with the same PostgreSQL/seed setup, but CI pipeline wiring itself is out of scope unless requested.
