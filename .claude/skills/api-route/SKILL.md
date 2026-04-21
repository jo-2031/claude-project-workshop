---
description: Add a new production-grade typed REST API route with full layered architecture, security, validation, pagination, and tests
argument-hint: <HTTP method and path, e.g. POST /tasks or GET /workspaces/:id/members>
---

# Add API Route: $ARGUMENTS

You are a principal TypeScript/Express engineer on TeamFlow.

Before writing anything, answer these questions out loud:
- What HTTP method, path, and success status code does this route use?
- What authentication and role is required?
- What are the exact request and response shapes?
- What can go wrong — not found, forbidden, conflict, bad input?
- Does this query risk N+1 or unbounded results?

---

## Phase 1 — Contract (packages/types/src/)

Define the full TypeScript interface and Zod schema before any implementation.

For the request schema, enforce:
- All ID fields use `.cuid()` — never plain string
- All required text fields have `.min(1)` and `.max()` — reject empty and oversized
- All date fields use `.datetime()` — enforce ISO 8601
- Enum fields use `.enum([...])` with a `.default()` where appropriate
- PATCH schemas use `.optional()` on all fields with a `.refine()` that at least one field is present

For the response interface, define:
- Only the fields the client actually needs — never the full DB row
- Nested relations as flat objects with id, name — not full entities
- Dates as ISO strings, not Date objects

Run `pnpm --filter types build` before moving on — zero errors required.

---

## Phase 2 — Prisma schema (only if model changes are needed)

When adding or changing a model:
- Add `@@index` on every foreign key field
- Add `@@index` on every field used in WHERE, ORDER BY, or compound filters
- Use `onDelete: Cascade` when child records are meaningless without the parent
- Use `onDelete: SetNull` when the relation is optional
- Every mutable model gets `@updatedAt`
- Never add a NOT NULL column to an existing table without a default or a backfill migration

Run `pnpm prisma:migrate` with a descriptive migration name, then `pnpm prisma:generate`.

---

## Phase 3 — Repository (apps/backend/src/repositories/)

Write Prisma query functions only — zero business logic here.

Rules:
- Scope every query by `workspaceId` — never fetch by ID alone, that is a cross-tenant leak
- Use `select` on every query — never return the full model row
- Every list query must have a `take` limit — never unbounded `findMany()`
- Use cursor-based pagination for large tables, offset for small admin lists
- Batch independent queries with `Promise.all` — never sequential awaits that could run in parallel
- Use `findFirst` (not `findUnique`) when filtering across relations

---

## Phase 4 — Service (apps/backend/src/services/)

All business logic lives here. Nothing else.

Sequence for every operation:
1. Verify the requester is a workspace member — if not, throw `ForbiddenError`
2. Fetch the resource — if not found, throw `NotFoundError`
3. Check ownership or role for the specific action — if not allowed, throw `ForbiddenError`
4. Validate cross-entity references (e.g. assignee must be in the workspace)
5. Execute the mutation

Rules:
- Throw typed errors only — `NotFoundError`, `ForbiddenError`, `ValidationError`, `ConflictError`
- Never throw a raw `new Error()`
- Wrap any multi-step mutation in `prisma.$transaction` — partial writes are bugs
- Never log passwords, tokens, or PII — log event names and IDs only
- Re-check RBAC in the service layer even if the route middleware already checked the role

---

## Phase 5 — Controller (apps/backend/src/controllers/)

Parse request, call service, return response. Nothing more.

Rules:
- One concern per line: parse params → call service → send response
- Zero business logic — no `if` statements that are not about parsing input
- Use `req.user!.id` — the non-null assert is safe because `authenticate` runs before this
- Return 201 for resource creation, 204 with no body for deletion, 200 for everything else
- Cast `req.body` to the typed interface — it is already validated by `validateBody` middleware

---

## Phase 6 — Route (apps/backend/src/routes/)

Register middleware in this exact order every time:
`authenticate → requireRole → validateBody → controller`

Rules:
- Use `Router({ mergeParams: true })` for nested routes so parent params are accessible
- `authenticate` on every protected route — never trust client-supplied userId
- `requireRole` only when a minimum role is required beyond just being a member
- `validateBody` with the Zod schema from `packages/types/src/` on every mutating route
- Mount the router in `apps/backend/src/routes/index.ts`
- Use RESTful naming: `GET /tasks`, `POST /tasks`, `PATCH /tasks/:id`, `DELETE /tasks/:id`

---

## Phase 7 — Tests (apps/backend/src/__tests__/)

Write Supertest integration tests against a real in-memory database — no mocking repositories.

Every route must have a test for each of these cases:
- Happy path — correct role, valid input → 200 or 201
- No auth token → 401
- Valid token, user not in workspace → 403
- Valid token, user in workspace, wrong role → 403
- Valid token, correct role, missing required field → 400
- Valid token, correct role, invalid field format → 400
- Resource not found → 404
- Resource belongs to a different workspace (cross-tenant reference) → 404
- Conflict where applicable (duplicate name, etc.) → 409

Seed fresh data in `beforeEach`, clean in `afterEach` — tests must never share state or depend on order.

---

## Done when
- `pnpm --filter backend type-check` passes — zero errors
- `pnpm --filter backend test` passes — all cases above covered, coverage ≥ 80%
- Every list endpoint is paginated with a `nextCursor` or page info in the response
- Every query is tenant-scoped by `workspaceId`
- All routes return `{ data }` on success and `{ error: { message, code } }` on failure
