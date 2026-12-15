# Tuychi AI handover

## Current architecture

Phase 0 is the repository baseline. The root contains the [agent instructions](AGENTS.md), [implementation plan](IMPLEMENTATION_PLAN.md), [progress log](PROGRESS.md), [product brief](PRODUCT_BRIEF.md), [design reference](tuychi.jpg), and Git ignore rules. There is no application runtime or dependency manifest yet.

## Completed features

- Local Git baseline and a workflow for one commit per completed implementation phase.
- Product and design references available directly from the checkout.
- Ignore rules for local configuration, common private key formats, SQLite database files, and generated outputs.

## Partially implemented features

None. Application implementation starts in Phase 1.

## Remaining tasks in priority order

1. P0: establish Next.js with TypeScript and Tailwind, Prisma/SQLite, local scripts, migrations, seed, and an environment template.
2. P0: implement authentication, role permissions, the landing page, marketplace search, and service details.
3. P0: connect events, AI planning and assistance, budgets, booking, simulated payments, role dashboards, and interactive catering.
4. P1: implement food waste optimization, guest coordination, invitations and RSVP, checklist and timeline, Sarpo, comparison, favorites, and notifications.
5. P2: implement product orders, advertising, subscriptions, advanced analytics, and additional localization. Verify the full demo flow.

## Known bugs and technical limitations

No runtime bugs can be assessed at this stage because there is no runnable application. No package compatibility, browser behavior, database migration, or AI integration has been verified.

## Architectural decisions

- Proposed runtime: modular Next.js App Router with TypeScript. Route Handlers and Server Actions will call shared server modules for validation, authorization, and business logic.
- Prisma will manage persistent SQLite using forward migrations. Use portable data types and constraints to support a later PostgreSQL migration. Store money as integer UZS.
- Use Uzbek Latin and UZS by default, starting with Bukhara. Use the attached gold, cream, white, and black visual direction.
- Keep Groq credentials server side and provide a deterministic planner when live AI is unavailable. Load 3D catering on demand and include a 2D fallback.
- Persist simulated payments and link each successful payment once to the corresponding order and budget. Enforce availability and ownership in server operations.

## Database and API structure

**Current:** no SQLite file, Prisma schema, migrations, seed script, or API routes. There were no preexisting records in the workspace.

**Planned:** the Prisma schema and migration history will live under `prisma/`. Core domains include users and role memberships, businesses and catalog, regions and categories, events and tasks, bookable resources and bookings, budget and payments, AI plans, catering configurations, and invitations and guests. The product brief contains the full entity inventory. App Router pages will serve public and role dashboards. Server actions will handle authenticated form mutations; API paths and payloads will be recorded here as they are implemented.

## Exact startup and testing commands

There is no startup or application test command in Phase 0. To inspect the committed baseline in PowerShell:

~~~powershell
Set-Location -LiteralPath 'D:/tuychi'
git status --short --branch
git log -1 --oneline
git show --check --oneline HEAD
node --version
npm.cmd --version
~~~

Phase 1 targets the following command interface. These scripts must be implemented and verified before use:

~~~powershell
npm.cmd ci
Copy-Item -LiteralPath '.env.example' -Destination '.env' -ErrorAction Stop
npm.cmd run db:init
npm.cmd run db:seed
npm.cmd run dev
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run start
~~~

Copy the template only when creating a new local environment. Use the development server at `http://localhost:3000` once Phase 1 is ready. Phase 1 should also add `npm.cmd run db:migrate` for subsequent schema updates.

## Next implementation step

Create the Next.js App Router scaffold inside the existing root, preserving the Git history and continuity files. Pin compatible dependencies in a lockfile, define the command interface above, and add the first Prisma migration and repeatable demo seed. Verify startup and checks, update the continuity files, and commit Phase 1.
