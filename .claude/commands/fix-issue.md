Fix GitHub issue #$ARGUMENTS in the TeamFlow monorepo.

---

## Step 1 — Read the issue fully
Run `gh issue view $ARGUMENTS` and read every line.
Understand:
- What is broken or missing
- What the expected behaviour is
- Any reproduction steps provided
- Any labels (bug, feature, backend, frontend)

Ask yourself: is this a bug fix, a missing feature, or a behaviour change?

## Step 2 — Find the relevant files
Do not guess at file locations. Search:
- For a backend issue: check `apps/backend/src/routes/`, `services/`, `repositories/`, `controllers/`
- For a frontend issue: check `apps/frontend/src/pages/`, `components/`, `api/`, `stores/`
- For a type issue: check `packages/types/src/`
- For a schema issue: check `apps/backend/prisma/schema.prisma`

Read every file involved before writing a single line of code.

## Step 3 — Plan the fix
State clearly before coding:
- Which files will change
- Which files will NOT change (important — scope matters)
- Whether the fix requires a Prisma migration
- Whether the fix requires a shared type change in `packages/types/src/`

If a type in `packages/types/src/` changes, that must happen before any backend or frontend change.

## Step 4 — Implement the fix
Change only what is needed to fix the reported issue.
Do not refactor, rename, or clean up unrelated code in the same change.
Follow the architecture rules:
- Prisma calls only in `repositories/`
- Business logic only in `services/`
- Controllers only parse and delegate
- Frontend data fetching only through React Query hooks

## Step 5 — Write or update tests
Every bug fix must have a test that would have caught it.
Every new behaviour must have a test that verifies it.

For backend: add a Supertest case in `apps/backend/src/__tests__/`
For frontend: add a Vitest case co-located next to the component

## Step 6 — Verify everything passes
Run in order:
1. `pnpm type-check` — zero errors
2. `pnpm --filter backend test` — all pass
3. `pnpm --filter frontend test` — all pass
4. `pnpm lint` — no warnings

## Step 7 — Close the issue summary
Comment on the issue (or state here):
- Root cause: what was wrong
- Fix: what changed and in which files
- Test: which test case covers it

## Done when
All checks pass and the reported issue no longer reproduces.
