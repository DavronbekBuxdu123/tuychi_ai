# Tuychi AI progress

## Phase 0 — Repository and continuity

- Inspected `D:/tuychi`. The workspace started empty and had no Git repository, application files, or database records.
- Detected Git 2.47.0 for Windows, Node.js 24.21.0, and npm 11.7.0.
- Added the agent workflow, phased implementation plan, handover, progress log, and ignore rules for secrets and local database files.
- Preserved the supplied product brief and design reference in the repository.
- Application checks are pending Phase 1. There is no app, dependency tree, database, or test suite at this stage.

## Next

Scaffold the Next.js application, add Prisma/SQLite and the environment template, and record the first verified startup and database commands.

## Phase 1A — Application and database source

- Added a Next.js App Router shell, Uzbek Latin branding, Tailwind theme, npm scripts, Prisma configuration, and a placeholder environment template.
- Added a forward SQLite migration covering regions, districts, categories, businesses, and services. The migration uses foreign keys, unique indexes, and checks for prices, capacity, and supported pricing units.
- Prepared a repeatable, non-overwriting catalog seed with 14 regions, 13 Bukhara city/district entries, 12 categories, 23 fictional businesses, and 40 services. Prisma execution remains part of Phase 1B.
- Verified three tests with `npm.cmd test` on Node.js 24.21.0. They run against an isolated in-memory SQLite database and exercise relational integrity, price constraints, and database URL configuration.
- Dependency installation had started and npm registry responses were slow. Lockfile creation, Prisma generation, real database seeding, lint, typecheck, build, and startup verification were pending at this checkpoint.

## P0 integration checkpoint

- Retried npm after an ECONNRESET and installed 587 dependencies with a lockfile. Next.js 16.5.1, Prisma 7.10.1, Auth.js 5 beta.32, React Three Fiber 9 and Drei 10 are installed. Auth.js v5 prerelease is the current integration selected for the installed Next.js release.
- Prisma generated the client and applied six forward migrations. Two seed runs succeeded. Verified counts: 14 regions, 13 Bukhara district/city entries, 12 categories, 23 businesses, 40 services/resources, 25 catering items, three demo accounts, and one demo event.
- Implemented first connected versions of the marketplace, account roles, event and cost tracking, AI planner and local assistant, booking and simulation payment, partner and admin panels, and 2D/3D catering.
- Passed the 15 unit and migration tests, ESLint, and the earlier TypeScript checkpoint. The public HTTP test passed and all three demo accounts were routed to the correct role dashboards.
- Production build, full write smoke, and browser/WebGL checks are in progress. No P1 completion claimed.

## P0 demonstration verification

- Production build passed, including TypeScript. Production server started on port 3001 with a disposable SQLite database.
- Full HTTP write test passed: registration, Bukhara event creation, persistent AI plan and application, booking, acceptance by the linked vendor, recorded demo payment and receipt, budget update, and saved catering configuration. The same suite checked three sign-ins and role boundaries.
- Browser testing found and fixed a locale-dependent currency hydration mismatch. Verified a WebGL canvas at 789 × 592 and a live calculation of 1,848,000 UZS when adding one 88,000 UZS rice dish to each of 20 tables with a 5% service fee.
- Checked the home page and table builder at a 390 px viewport. The home hero image loaded. The local development app remains available at http://localhost:3000.
- Rebuilt successfully after the browser fixes. Live Groq was not tested because the local demo uses the deterministic fallback.

## Catering quotations and P0 budget refinement

- Added manual expense editing. Added a portion estimator that considers group size, seating, serving size, and event duration and applies recommendations only when selected.
- A customer can send a saved table snapshot to a catering vendor. The vendor can quote and the customer can accept. Acceptance creates a catering order and replaces the configuration estimate with one committed expense.
- Applied the seventh forward migration to the local database and seeded one additional catering listing for the demo vendor (41 service listings and resources).
- ESLint, TypeScript, production build, and all 16 automated tests passed. An isolated production write test passed the full P0 flow and the catering quote flow. Verified the exact `db:init` wrapper against empty SQLite files. It sets `RUST_LOG=info` for [Prisma issue 29355](https://github.com/prisma/orm/issues/29355).

## Event coordination and digital invitations

- Applied migration 008 to the existing local database. Added tasks, timeline, guest lists and seating with a capacity constraint, three digital invitation templates, QR, public RSVP, and email-bound family invitation links.
- Applying an AI plan now creates checklist tasks and planned expenses atomically. The public invitation queries only explicitly published fields.
- ESLint, typecheck, production build, and 18 automated tests passed. The isolated production test verified the AI checklist, guest seating and timeline forms, QR image, reservation of private event fields, and RSVP persistence along with the previous full flow.

## Marketplace and regional extensions

- Added date range and rating filters, service comparison, per account favorites, approved public reviews, administrator review moderation, and database backed notifications.
- Added regional custom cards clearly marked as demo guidance and event scoped Sarpo lists with side, price, and purchase state.
- Applied migration 009 to the existing SQLite database. ESLint, typecheck, 18 automated tests, and production build passed.
- Isolated production smoke confirmed favorites, rating filter, comparison, notification delivery, demo reviews, customs, and Sarpo creation and purchase state. Previous core, catering, and coordination flows still pass.

## Product marketplace, advertising and tariffs

- Added four fictional products, merchant product controls, customer carts and simulated checkout with transactional stock checks, order history, and admin moderation.
- Added campaign scheduling and approval, sponsored placements and deduplicated impression/click analytics. Added configurable tariff and commission amounts and a simulated monthly business subscription.
- Added budget and business analytics charts plus homepage links for the verified core flows.
- Migration 010 applied to the local database. ESLint, typecheck, 19 automated tests, production build, and isolated production smoke passed. The full smoke test verified checkout stock and receipt, ad approval and tracking, tariffs, and subscription activation as well as previous flows.

## Release checkpoint recovered

- The previous session stopped after the release smoke test passed on port 3006. Migration 011 and release source were present locally, while Git HEAD remained at 3cc58fe.
- Preserved the recovered functionality: validated media uploads and private invitation covers, service packages, catering presets, business profiles, catalog moderation, AI plan and table comparisons, and the demo walkthrough.
- Re-ran ESLint, TypeScript, all 20 automated tests, and the production build. Applied all 11 migrations and ran the seed twice against a fresh isolated SQLite file. The complete release smoke suite passed on port 3011.

## Final demo verification and administrator monitoring

- Added search and pagination for administrator views of bookings, service orders and simulated payments. Verified the views with write-generated records and checked that customer and business roles are redirected.
- Added transaction-backed catering quote notifications. An identical resubmission leaves a single notification.
- ESLint, TypeScript, 20 automated tests, production build and the full release smoke suite including the operations checks passed. All writes ran against isolated SQLite files.
- Read-only checks on the existing local database reported `integrity_check=ok` and zero foreign key errors. Restarted the old development process that held a stale Prisma client. The homepage, 3D builder, products and service detail returned HTTP 200 on port 3000.
- Browser tooling was unavailable in the resumed session. The earlier browser verification of WebGL and the 390 px layout remains recorded above. The final release was verified over HTTP in deterministic AI mode.

## Premium UI release

- Refreshed the home page, service and product browsing, authentication, all three role workspaces, and table builder. Used the supplied palette, shared component styles, role navigation, real catalog and dashboard data, and marked illustrative images.
- Added explicitly enabled loopback-only demo shortcuts for the three seeded roles. Production denies seed admin credentials and sessions. Existing server authorization, persistent data, schema and simulated payment flows were preserved.
- Fixed charts extending beyond three mobile pages and added a brand favicon. Next.js browser tests use a separate ignored output directory so production builds can run independently.
- Lint, typecheck, 21 tests, production build and the full release, operations and production smoke suite passed. Chrome inspected 120 visits at 1440 × 1000 and 390 × 844 and passed the three role logins, mobile menus, help dialog, food filters and totals, and WebGL. Saved 29 screenshots from the disposable database. The main SQLite database passed read-only integrity and foreign key checks.
- Live Groq and real payment gateways were outside verification. Next, implement event editing and direct service attachment with existing event access checks.

## Neon and Vercel preparation

- Preserved the verified SQLite demo on branch `demo-day-sqlite` at `807dde4`. The existing eleven SQLite migrations and database records remain available locally.
- Applied the two PostgreSQL migrations to Neon. Both migrations and two seed runs passed on disposable PostgreSQL 17. Direct PostgreSQL regression checks passed for concurrent booking and availability writes, adjacent slots, payment uniqueness and amount constraints.
- The first online seed reached its transaction timeout. Retrying with the direct connection and an increased seed timeout. Production credentials are generated locally and ignored by Git. The Vercel import and public URL are pending.
- Scanned deployment dependencies and pinned the patched Effect version through the Prisma CLI dependency. npm audit reported zero vulnerabilities.

- Vercel-equivalent production build and the complete production HTTP suite passed on local PostgreSQL 17. The test covered customer/business/admin login, booking and payment, budget and 3D catering persistence, commerce, invitation privacy, and uploaded media.
- GitHub remote configured for the owner-provided repository. The initial push returned 403 because the active credential belonged to a different GitHub account. Repository owner authorization is needed before retrying.

- Verified completed Neon seed with 2 finished migrations, 14 regions, 41 services, 4 products, 3 menus and 3 role users. Public pages and all three real account logins passed on a locally hosted production build connected to Neon.
- Published the deployment code on GitHub `main` at `b2469e4` after owner authorization. The owner will import it into Vercel. Vercel URL verification, custom domain and the optional live Groq path remain pending.
- Confirmed the SQLite fallback serves the marketplace at http://localhost:3007. The original database passed its read-only integrity and foreign key checks.

## Brand mark

Replaced the calendar logo with the Bukhara arch and heart mark. Header, footer, authentication artwork and favicon use the same mark. Production build and local Chrome desktop/mobile checks passed.

Replaced the generated mark with the project owner's gold medallion image. The optimized 384 px logo and 64 px favicon were checked.

## Catalog content expansion

- Added 36 optimized listing illustrations. All 41 existing demo service listings now resolve to distinct photos. Partner uploads take priority, and demo artwork is labeled as illustrative.
- Added individual Uzbek booking notes for all 41 demo services and category-specific questions. No database migration or seed is needed.
- Lint reported zero errors and one warning in ignored video tooling. Typecheck, all 21 tests and production build passed. Verified 41 image URLs, four desktop catalog categories and four mobile service details in Chrome.
