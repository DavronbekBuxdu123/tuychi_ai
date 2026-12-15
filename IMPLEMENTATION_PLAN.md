# Tuychi AI implementation plan

[Product brief](PRODUCT_BRIEF.md) · [Design reference](tuychi.jpg) · [Current handover](HANDOVER.md)

| Priority | Phase | Status | Completion criteria |
| --- | --- | --- | --- |
| Foundation | 0. Repository and continuity | Complete | Local Git initialized, product references and continuity documents committed, empty application and data state recorded. |
| P0 | 1. App and data foundation | Verified | Next.js App Router scaffold with TypeScript and Tailwind. Add lockfile, local scripts, Uzbek Latin interface shell, Prisma/SQLite migration, repeatable seed with fictional records, and environment template. Document commands and verify a clean local launch. |
| P0 | 2. Accounts and marketplace | Core smoke passed | Auth.js registration and sessions, server authorization for customer/business/admin, public homepage, database backed service search and detail pages, and verified listing filters. |
| P0 | 3. Events, AI, and budgets | Core verified | Event creation and member permissions, budget tracking with integer UZS, AI planner with three strategies, context aware assistant, Groq integration and deterministic fallback, validated recommendations, and plan persistence. |
| P0 | 4. Booking, payment, and dashboards | Core verified | Resource availability, transactional confirmation and overlap protection, simulated payments with duplicate prevention, budget synchronization, role dashboards, and core admin management. |
| P0 | 5. Interactive catering | Core verified | Lazy loaded 3D table builder, 2D fallback, real time cost calculations, persistent configurations, and business catering request and quotation flow. Stabilize the connected P0 demo. |
| P1 | 6. Event coordination | Core verified | Food waste optimization, digital invitations and QR/RSVP, guest seating, checklist and timeline, customs and Sarpo, comparison, favorites, and persistent notifications. |
| P2 | 7. Marketplace expansion | Core verified | Product carts and orders, advertising and moderation, subscriptions and commissions, advanced analytics, and localization expansion. |
| Release | 8. Demo readiness | Release suite passed | Verify the full Bukhara wedding scenario, responsive layout, permissions, data preservation, test suite and production build. Record demo steps and limitations. |
| Release | 9. Premium UI | Desktop, mobile, and production verified | Apply the brand across the marketplace, authentication, role dashboards and catering. Verify local demo gating, browser routes and responsive screenshots. |
| Release | 10. Neon and Vercel | In progress | Preserve the SQLite checkpoint. Verify PostgreSQL integrity and demo roles, prepare GitHub import, then verify the public Vercel deployment. |

Demonstrate with a fictional future Bukhara wedding for 200 guests and a 200,000,000 UZS budget. The core flow connects plan, booking, payment, budget, and catering through persistent records. See the brief for exact seed targets and the full demonstration flow.

## Brand mark update

The shared header, footer, authentication and favicon use the owner-supplied gold medallion.

## Catalog content expansion

The 41 existing demo services now have individually mapped images and tailored booking notes. Chrome verification passed for the sampled catalog and detail pages.
