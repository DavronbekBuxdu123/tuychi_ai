# Tuychi AI agent instructions

Start with [HANDOVER.md](HANDOVER.md), then read [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), [PROGRESS.md](PROGRESS.md), and the relevant parts of [PRODUCT_BRIEF.md](PRODUCT_BRIEF.md). The product brief and [promotional image](tuychi.jpg) describe the target product and visual direction. Check the current task and Git history before beginning.

## Work and commit by phase

1. Run `git status --short --branch` and `git log -5 --oneline`. Inspect current source, migrations, and relevant user changes.
2. Work on the highest priority authorized task. Preserve working behavior and user changes.
3. Verify the phase through its normal entry points. Run the applicable checks from HANDOVER.md and record actual outcomes, including any checks blocked by dependencies or credentials.
4. Before committing each major task, update AGENTS.md (including the current repository stage), IMPLEMENTATION_PLAN.md, PROGRESS.md, and HANDOVER.md. Keep command, route, and schema information aligned with the code in that commit.
5. Review staged paths and content with `git diff --cached --name-status` and `git diff --cached`. Commit the completed phase with a descriptive message.

## Data and secrets

- Preserve existing records. Use forward migrations, back up persistent data before risky migrations, and verify migration behavior with a disposable copy.
- Keep seed operations repeatable. Use stable demo IDs and create missing seed records without overwriting user data. Run destructive commands only against explicitly disposable databases.
- Keep API keys, passwords, signing secrets, private keys, environment files, and database snapshots out of Git. Commit only placeholders in `.env.example`. Demo identities may be documented; supply demo passwords through local environment variables.
- Enforce role permissions and record ownership on the server. Keep public invitation data separate from private event data.

## Current repository stage

The 41 seeded demo services have individual illustrations and booking notes. Partner uploads take priority.

The premium UI release passes production smoke and Chrome verification of 60 route and state combinations at two viewport sizes. Browser evidence is indexed in docs/screenshots/README.md. The owner-supplied gold medallion brand mark is shared by the header, footer, authentication and favicon. Neon migrations have been applied. Use the separate PostgreSQL and SQLite migration histories and follow docs/DEPLOYMENT.md for Vercel verification.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
