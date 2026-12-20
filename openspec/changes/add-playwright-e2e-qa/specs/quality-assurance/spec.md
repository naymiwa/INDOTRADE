# Spec Delta

## Purpose

Defines the browser-based quality-assurance suite that verifies NusaSource's critical public, authentication, buyer, supplier, i18n, AI-agent, and responsive workflows against deterministic seeded test data.

## ADDED Requirements

### Requirement: Isolated and repeatable E2E test data

The E2E suite SHALL run against a dedicated PostgreSQL test database that is separate from development and production data, and each run SHALL start from a fresh migrated and seeded state.

#### Scenario: Fresh suite preparation
- **WHEN** a developer or CI job prepares the E2E database before running the suite
- **THEN** the dedicated test database contains the applied Prisma migrations and the documented demo accounts and catalogue data, without altering the development database

#### Scenario: Missing test database configuration
- **WHEN** the suite is started without a reachable dedicated test database
- **THEN** it fails fast with a clear error explaining how to configure the test database instead of running against the development database

### Requirement: Authentication coverage

The suite SHALL verify buyer and supplier sign-in, sign-out, invalid credential handling, and protected-route redirects.

#### Scenario: Demo buyer signs in
- **WHEN** the demo buyer signs in with valid credentials
- **THEN** the buyer dashboard loads and the session persists across navigation

#### Scenario: Invalid credentials are rejected
- **WHEN** a user submits an invalid email or password
- **THEN** the login page displays an error and does not create a session

#### Scenario: Unauthenticated protected route
- **WHEN** an unauthenticated visitor opens a buyer or supplier dashboard route
- **THEN** the visitor is redirected to the login page with a return path

#### Scenario: Sign out
- **WHEN** a signed-in user signs out
- **THEN** the session is cleared and revisiting a protected route redirects to login

### Requirement: Registration and form validation coverage

The suite SHALL verify buyer and supplier registration and client-visible validation feedback for invalid submissions.

#### Scenario: Buyer registration succeeds
- **WHEN** a visitor completes buyer registration with valid unique details
- **THEN** the account is created and the buyer is redirected to the buyer dashboard

#### Scenario: Supplier registration succeeds
- **WHEN** a visitor completes supplier registration with valid unique details
- **THEN** the account is created and the supplier is redirected to the supplier dashboard

#### Scenario: Invalid registration is rejected
- **WHEN** a visitor submits required registration fields empty or with an invalid email
- **THEN** field-level validation messages are shown and no account is created

### Requirement: Role-based access control coverage

The suite SHALL verify that buyer-only and supplier-only areas enforce role restrictions.

#### Scenario: Buyer is blocked from supplier area
- **WHEN** a signed-in buyer navigates to a supplier dashboard or RFQ route
- **THEN** the buyer is redirected to the buyer dashboard and cannot read supplier data

#### Scenario: Supplier is blocked from buyer area
- **WHEN** a signed-in supplier navigates to a buyer dashboard or RFQ route
- **THEN** the supplier is redirected to the supplier dashboard and cannot read buyer data

### Requirement: Public discovery and locale switching

The suite SHALL verify public discovery pages, core filters, and English/Indonesian language switching with persistence.

#### Scenario: Public pages load
- **WHEN** a guest visits the landing page, supplier directory, product directory, and a supplier detail page
- **THEN** each page renders its primary content without an application error

#### Scenario: Supplier or product filtering works
- **WHEN** a guest applies a category or search filter on a discovery page
- **THEN** the results reflect the selected filter and the filter remains represented in the UI

#### Scenario: Language switching persists
- **WHEN** a user switches the interface from English to Indonesian
- **THEN** interface copy changes to Indonesian and the preference persists on the next page load

### Requirement: Core buyer workflow coverage

The suite SHALL verify buyer supplier discovery, saving a supplier, RFQ creation, and viewing the RFQ after submission.

#### Scenario: Save a supplier
- **WHEN** a signed-in buyer saves a supplier from discovery or the supplier detail page
- **THEN** the supplier appears in the buyer's saved suppliers list

#### Scenario: Create and submit an RFQ
- **WHEN** a signed-in buyer fills a valid RFQ form and submits it
- **THEN** the RFQ is created, appears in the buyer's RFQ list with its status, and its detail page shows the submitted information

#### Scenario: Invalid RFQ submission
- **WHEN** a buyer submits the RFQ form with a required field missing or invalid
- **THEN** validation feedback is shown and no RFQ is created

### Requirement: Core supplier workflow coverage

The suite SHALL verify supplier RFQ handling, quotation submission, and buyer visibility of the submitted quotation.

#### Scenario: Supplier views incoming RFQ
- **WHEN** the demo supplier signs in and opens an invited RFQ from the inbox
- **THEN** the RFQ request details and quotation form are visible

#### Scenario: Supplier submits quotation
- **WHEN** the supplier submits a valid quotation for an invited RFQ
- **THEN** the quotation is saved with its submitted status and the buyer sees the quotation on the RFQ detail page

### Requirement: AI Sourcing Agent offline coverage

The suite SHALL verify the Sourcing Agent workflow deterministically in offline mode without invoking an external AI provider.

#### Scenario: Agent runs in offline mode
- **WHEN** the buyer opens the Sourcing Agent without an external AI provider configured
- **THEN** the page identifies offline mode and returns a structured brief for a sample sourcing request

#### Scenario: Buyer approves a proposal
- **WHEN** the buyer reviews the generated matches and approves a proposal
- **THEN** the system records the run and creates or opens the draft RFQ flow with the buyer remaining in control of sending it

### Requirement: Responsive and loading/error-state checks

The suite SHALL include smoke coverage for mobile layouts, loading states, and not-found/error handling.

#### Scenario: Mobile navigation smoke test
- **WHEN** the suite loads key public and authenticated pages at a mobile viewport
- **THEN** primary navigation is usable and core page content is visible without horizontal overflow failures

#### Scenario: Unknown route and invalid resource handling
- **WHEN** a user visits an unknown route or a detail page for a nonexistent resource
- **THEN** the application renders the localized not-found experience instead of crashing

### Requirement: Reproducible test commands and reports

The test suite SHALL be runnable through documented project scripts with headless browser execution and useful failure diagnostics.

#### Scenario: Developer runs the suite locally
- **WHEN** a developer follows the documented command after installing dependencies and browser binaries
- **THEN** the suite runs headlessly, prints per-test results, and produces traces or screenshots on failure

#### Scenario: CI runs the suite
- **WHEN** CI invokes the documented E2E command with a configured PostgreSQL test database
- **THEN** the same suite runs non-interactively and exits non-zero if any test fails
