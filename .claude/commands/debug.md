Debug this problem: $ARGUMENTS

---

## Step 1 — Understand the symptom fully
Before looking at any code, answer:
- What is the exact error message or unexpected behaviour?
- Where does it occur — backend API, frontend component, database query, or build?
- Is it always reproducible or intermittent?
- What changed recently that could have caused this?

## Step 2 — Trace backwards from the failure point
Do not guess. Follow the execution path:

For a backend API error:
- Read the route file → controller → service → repository in that order
- Check what middleware runs before the handler (authenticate, validateBody, requireRole)
- Check what the Prisma query returns — could it be null where not expected?

For a frontend error:
- Read the component that fails
- Check the React Query hook it uses — what does the query key look like?
- Check the API client call — is the URL correct including workspaceId?
- Check the Zustand store state if the component reads from it

For a TypeScript error:
- Read the type definition that is causing the conflict
- Check if the type lives in `packages/types/src/` or is defined locally
- Check if the issue is a missing `import type` or a wrong field name

For a Prisma error:
- Read the Prisma schema for the model involved
- Check the query for missing `where` clauses, wrong relation names, or missing required fields

## Step 3 — Identify the root cause
State the root cause clearly in one sentence before fixing anything.
Do not fix symptoms — fix the cause.

Root causes are usually one of:
- A type mismatch between what the backend returns and what the frontend expects
- A missing null check where Prisma can return null
- A wrong API path (workspaceId missing, wrong resource nesting)
- A stale React Query cache key that does not match what was invalidated
- A middleware ordering issue in the Express route
- An environment variable that is undefined at runtime

## Step 4 — Fix only the root cause
Change the minimum number of lines needed to fix the root cause.
Do not refactor surrounding code while fixing a bug.
Do not add features or clean up unrelated things.

## Step 5 — Verify the fix
Run `pnpm type-check` — zero errors required.
Run the tests most relevant to the changed file: `pnpm --filter backend test` or `pnpm --filter frontend test`.
If the bug was in a flow with no tests, write one test that would have caught it.

## Step 6 — Report
State in two sentences:
- What was wrong and why
- What you changed and in which file
