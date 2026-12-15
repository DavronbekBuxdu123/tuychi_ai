# Tuychi AI handover

## Current architecture

Next.js App Router (TypeScript, React, Tailwind) serves Uzbek Latin pages. Prisma 7 uses persistent SQLite via the better-sqlite3 adapter. Public catalog queries are in `lib/catalog.ts`. Server actions under `app/` handle validated mutations, and role and event access rules live in `lib/current-user.ts` and `lib/events.ts`. Three.js, React Three Fiber, and Drei load on demand from the table builder. The 2D view is the default.

## Completed features and verification

- Local Git, dependency lockfile, environment template, catalog seed, and eleven forward migrations.
- The local seed has 14 regions, 13 Bukhara city/district entries, 12 categories, 23 fictional businesses, 41 services and resources, 25 catering items, three role accounts, and a 200 guest demo event. Two successive seed runs succeeded.
- Public HTTP smoke passed for home, service search, service details, planner, table builder, partner page, login, and registration routes. All three seeded roles signed in. Anonymous and customer access to the administrator dashboard was correctly redirected.
- Twenty automated tests currently pass, covering calculations, role separation, price constraints, migration chain, booking collision protection, and duplicate payment prevention.

- Production build and startup passed. The isolated write suite passed registration, event creation, AI plan application, booking, confirmation, demo payment, and catering persistence.

- Catering requests, vendor quotes, accepted orders, and synchronized budget commitments passed the isolated write test. The builder includes deterministic portion recommendations and manual expenses can be edited.

- Event coordination integrates tasks, guest seating, event-day timeline, QR invitations, and RSVP. Its production smoke test passed and verified that public invitations omit budget and guest records. Event owners can also create expiring email-specific collaboration links.

- Marketplace comparison, account favorites, ratings, public approved reviews, notifications, demo customs, and event Sarpo passed production smoke.

- Product catalog, demo checkout and stock accounting, merchant product management, sponsored placements, campaign approval and metrics, administrator tariffs, demo subscription, and budget/business charts passed production verification.

Release smoke verified photo uploads, unpublished cover protection, service packages, menu presets, comparison routes, service moderation, protected operations search and duplicate quote notification prevention.

## Partially implemented features

- Source and routes exist for customer events, manual expenses, AI planning and event assistance, booking, simulated payments, table configurations, business service and calendar management, and baseline admin moderation. The complete demo write flow passed on a disposable production database.
- Groq integration writes validated advice around deterministic, catalog based allocations. Local fallback and pure calculations are covered. A live key and network are needed to verify the live path.
- The table builder stores configurations and optional budget expenses. Earlier browser testing verified WebGL rendering, live totals and the 390 px responsive layout. In the resumed session the browser tool was unavailable, and the current build passed the HTTP check and saved-configuration flow.
- Business and administrator pages cover core management. The administrator can search bookings, service orders and simulated payments. Broader CRUD and analytics remain incomplete.

## Remaining tasks in priority order

1. Verify real Groq responses in an environment with its own API key. The local release suite runs in deterministic mode.
2. Complete remaining brief coverage for event editing, direct service replacement or attachment in plans, and the remaining administrator reporting and CRUD screens.
3. Expand regional seed content and advanced analytics. Extend the existing navigation dictionary to full Russian and English content when needed.

## Known bugs and technical limitations

- Prisma on this Windows machine returned a blank schema engine error until the connection path was normalized and the engine logging environment was set. CLI and runtime now use the same absolute SQLite filename.
- Business approval and public resource access are enforced server side. Password reset, distributed throttling, and production deployment settings remain future work.
- For demo payments the provider buttons record a simulation. There is no external gateway or money movement.
- Price inputs and per entity totals use nonnegative 32 bit integer UZS amounts. The demo catering fee is 5%. A partially occupied final table receives the full configuration.
- Seed operations do not overwrite existing records. Demo sign-in passwords are not rotated by reseeding. Database files and environment secrets remain ignored.

## Architecture decisions

- Move shared calculations into pure TypeScript and rerun financial calculations on the server before persistence.
- Use database constraints, unique keys, and triggers for resource overlap and duplicate success even if an application path is bypassed. Preserve custom SQL during later SQLite table rebuilds.
- Session identity comes from Auth.js. Resolve active account roles from the database on protected requests. Scope event mutations to owners or editor members and business mutations to their owners.
- Treat Groq output and user text as untrusted. Validate model responses and keep actual catalog prices independent from model text.

## Database and API structure

- Migrations `20261215000100`–`20261215001100` cover catalog, accounts and auth limits, events/members/expenses, AI plans, availability/bookings/orders/payments, and catering products/configurations.
- Events connect to budgets, bookings, plans, and table configurations. Confirmed booking writes the order and commitment together. A successful simulated payment updates the order and expense in the same transaction.
- Auth HTTP handlers live at `/api/auth/[...nextauth]`. Other mutations use App Router Server Actions. Public pages include `/`, `/services`, service detail, `/ai-planner`, `/table-builder`, `/partners`, `/register`, and `/login`. Role entry points are `/dashboard`, `/business`, and `/admin`.

## Exact local startup and testing commands

From PowerShell in the repository root:

~~~powershell
npm.cmd ci
if (!(Test-Path -LiteralPath '.env')) {
    Copy-Item -LiteralPath '.env.example' -Destination '.env'
}
# Set the local AUTH_SECRET and optional DEMO_PASSWORD before continuing.
npm.cmd run db:init
npm.cmd run db:seed
npm.cmd run dev
~~~

Open http://localhost:3000. Setup and demo identities are in [README.md](README.md). Run checks in another shell:

~~~powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
node scripts/smoke.mjs
npm.cmd run build
npm.cmd run start
~~~

For a full write smoke run, provision an isolated SQLite database and use an alternate port. Never point it at user records.

~~~powershell
# Choose a new smoke*.db filename for each write run, in both shells.
$env:DATABASE_URL = 'file:./prisma/smoke-final-ops.db'
# Use a whitespace override to exercise local AI even if a live key is configured.
$env:GROQ_API_KEY = ' '
$env:AUTH_URL = 'http://localhost:3012'
npm.cmd run db:init
npm.cmd run db:seed
npm.cmd run start -- --hostname localhost --port 3001
~~~

In a second shell:

~~~powershell
$env:SMOKE_URL = 'http://localhost:3012'
$env:SMOKE_DATABASE_FILE = 'prisma/smoke-final-ops.db'
node scripts/smoke.mjs --write --quote --invite --community --commerce --release --operations
~~~

## Next implementation step

The local hackathon demo is ready. For the next development pass, implement event editing and service attachment with existing event access checks, then extend the release suite. Follow [DEMO.md](DEMO.md) to present the verified demo.
