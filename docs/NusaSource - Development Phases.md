# NusaSource — Development Phases

Extracted from the master development prompt (Section 15: Development Strategy).

Do not attempt to implement everything in one uncontrolled step. Work in phases.

## Phase 1 — Repository Inspection and Planning

Before writing code:
1. Inspect the existing project.
2. Identify the framework and current dependencies.
3. Check the existing file structure.
4. Identify existing implementation.
5. Do not overwrite working code without understanding it.

Then provide:
- Architecture proposal.
- Development plan.
- Main dependencies.
- Database plan.
- Main routes.
- Potential risks.

## Phase 2 — Foundation

Implement:
- Next.js foundation.
- TypeScript configuration.
- Tailwind.
- Design tokens.
- Global layout.
- Typography.
- Shared UI components.
- Internationalization foundation.
- Authentication foundation.

## Phase 3 — Public Website

Implement:
- Landing page.
- Navigation.
- Footer.
- Supplier discovery.
- Product discovery.
- Supplier detail page.

## Phase 4 — Authentication and Dashboards

Implement:
- Registration.
- Login.
- Role selection.
- Buyer dashboard.
- Supplier dashboard.
- Protected routes.

## Phase 5 — Database Integration

Implement:
- Database schema.
- Migrations.
- Seed data.
- Supplier CRUD.
- Product CRUD.
- RFQ CRUD.
- Quotation CRUD.

## Phase 6 — Core Sourcing Workflow

Implement:
- Buyer supplier discovery.
- Supplier filtering.
- Saved suppliers.
- RFQ creation.
- Supplier RFQ management.
- Quotation submission.
- Buyer quotation review.

## Phase 7 — AI Foundation

Implement:
- AI service abstraction.
- Sourcing request parser interface.
- Matching service interface.
- RFQ copilot interface.
- AI error handling.

Only integrate actual LLM functionality when the core workflow is stable and credentials are available.

## Phase 8 — Quality Assurance

Test:
- Authentication.
- Role permissions.
- Form validation.
- Database operations.
- Language switching.
- Responsive layouts.
- Error handling.
- Loading states.
- Core buyer workflow.
- Core supplier workflow.

Fix all critical errors.

## Phase 9 — Deployment Preparation

Prepare:
- Production environment variables.
- Database deployment.
- Build validation.
- Deployment configuration.
- README.
- Setup instructions.
- Demo account instructions.
