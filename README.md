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
pnpm db:seed                  # load clearly-labelled demo data
pnpm dev                      # http://localhost:3000
```

Demo accounts (fictional data): `buyer@demo.nusasource.test` and `supplier@demo.nusasource.test`, password `Demo2026!`.
