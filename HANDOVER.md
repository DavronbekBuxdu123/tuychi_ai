# Tuychi AI handover

## Current architecture

Phase 1A supplies the Next.js App Router scaffold, TypeScript configuration, Tailwind theme, and a server side Prisma client factory. The root page provides the Uzbek Latin application shell. Product scope and visual direction are in [PRODUCT_BRIEF.md](PRODUCT_BRIEF.md) and [tuychi.jpg](tuychi.jpg).

## Completed features

- Local Git and continuity documents.
- Initial catalog schema and tested SQLite migration.
- npm commands and local environment template.
- Dependency free test suite for the first migration and database configuration.

## Partially implemented features

- Next.js scaffold and catalog seed source are in place. Package installation and integrated verification are in progress.
- The home page is a shell. Database browsing, search, service details, and authentication are part of Phase 2.

## Remaining tasks in priority order

1. Complete dependency installation and lockfile generation. Verify Prisma migration and seeding, startup, lint, typecheck, and build.
2. Implement account registration, Auth.js sessions, server side role checks, homepage, marketplace filters, and service details.
3. Deliver events, AI planner and assistant, budgets, availability, booking, simulated payments, dashboards, and 3D catering. Stabilize the connected P0 demo.
4. Implement food waste optimization, guest coordination, digital invitations and RSVP, checklist, timeline, Sarpo, comparison, favorites, and notifications.
5. Implement product ordering, advertising, monetization, analytics expansion, and localization. Verify the full demonstration.

## Known bugs and technical limitations

The npm registry is responding slowly on this machine. Until dependencies install and the lockfile is present, use the independent test command below. The fixture is fictional and the seed has yet to be verified with Prisma. There are no accounts, live AI calls, or application API routes at this checkpoint.

## Architectural decisions

- The Next.js App Router serves public and role specific pages. Shared server modules own data access, validation, permissions, and business logic.
- Use Prisma and persistent SQLite with forward migrations and integer UZS. Preserve custom SQL checks when later migrations rebuild a table.
- Seed stable keys with empty updates to preserve existing user and demo records. Never track real configuration, credentials, or database files.
- Planned: Groq with a deterministic fallback, lazy loaded WebGL with a 2D fallback, transactional booking confirmation, and one successful simulated payment per order.

## Database and API structure

- `prisma/schema.prisma` models Region → District → Service, Category → Service, BusinessProfile → Service, and nested categories.
- `prisma/migrations/20261215000100_catalog_foundation/migration.sql` establishes catalog tables and constraints.
- `prisma/seed.ts` and `prisma/demo-vendors.ts` contain the fictional Bukhara catalog. The seed preserves an existing row with the same key.
- `lib/db.ts` creates a Prisma connection using `DATABASE_URL` or `file:./prisma/dev.db`.
- `/` is the only current page. No HTTP API routes are registered.

## Exact startup and testing commands

Run in PowerShell from the repository root. The verified command is:

~~~powershell
npm.cmd test
~~~

After dependency installation completes, verify this workflow:

~~~powershell
npm.cmd ci
if (!(Test-Path -LiteralPath '.env')) {
    Copy-Item -LiteralPath '.env.example' -Destination '.env'
}
npm.cmd run db:init
npm.cmd run db:seed
npm.cmd run dev
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run start
~~~

Use http://localhost:3000 for local smoke testing. Run verification commands in another shell while the server is running. Use `npm.cmd run db:migrate -- --name change_description` to author later migrations against a development database.

## Next implementation step

Finish npm installation, verify the migration and repeatable seed against an isolated SQLite database, and smoke test development and production startup. Then finish the public marketplace and account workflows.
