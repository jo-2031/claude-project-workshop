Find and fix every TypeScript error in the TeamFlow monorepo.

---

## Step 1 — Get the full error list
Run `pnpm type-check` across all packages and capture every error.
Read the output in full before touching any file.

## Step 2 — Triage before fixing
Group errors by root cause — do not fix one error at a time blindly.
Common root causes in this repo:
- A shared type in `packages/types/src/` is wrong or missing — fix this first, it cascades
- A function is missing a return type annotation
- An Express `req.params` field typed as `string | string[]` — cast with `String()`
- A Prisma query returns `null` but the caller does not handle it
- An import is using a value import instead of `import type`

## Step 3 — Fix in dependency order
Always fix in this order:
1. `packages/types/src/` first — shared types affect both apps
2. `apps/backend/` second
3. `apps/frontend/` third

After fixing each file, mentally verify the error is resolved before moving to the next.

## Step 4 — Forbidden fixes
Never do any of these to silence a TypeScript error:
- Add `any` type
- Add `as unknown as X` cast
- Add `// @ts-ignore`
- Add `// @ts-expect-error` without a documented reason
- Widen a type to `string` when a narrower type exists

If a proper fix is not obvious, read the file that defines the type and understand what it should be.

## Step 5 — Verify zero errors
Run `pnpm type-check` again after all fixes.
The only acceptable output is zero errors.
If new errors appear, fix them before stopping.

## Done when
`pnpm type-check` output shows zero errors across all three packages — types, backend, frontend.
