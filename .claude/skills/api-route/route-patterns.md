# Route Patterns — TeamFlow

## Middleware order
Always register in this sequence — never skip or reorder:
authenticate → requireRole → validateBody → controller

## HTTP status codes
- 200 — successful read or update
- 201 — resource created
- 204 — resource deleted, no response body
- 400 — invalid input (Zod validation failure)
- 401 — missing or invalid auth token
- 403 — authenticated but not allowed (wrong role or not a member)
- 404 — resource not found or belongs to another workspace
- 409 — conflict (duplicate, constraint violation)

## Response envelope rule
Every endpoint returns the same shape — no exceptions:
- Success: wrap result in a `data` key
- Error: wrap in an `error` key with `message` and `code` fields

## Tenant scope rule
Every query that looks up a resource must scope by `workspaceId`.
Fetching by ID alone is a cross-tenant data leak.
Use `findFirst` with a `workspaceId` filter — not `findUnique` by ID only.

## Pagination rule
No list endpoint returns unbounded results.
Cap `take` at a maximum server-side — never trust the client's requested page size.
Return a `nextCursor` in the response when there are more results.
Use cursor-based pagination for large tables, offset for small admin lists.

## RBAC rule
Check membership before checking the resource.
Check ownership or role before executing the mutation.
Always re-check RBAC in the service layer — route middleware alone is not enough.

## Transaction rule
Any operation that writes to more than one table must use a transaction.
If any step fails, all steps must roll back — no partial writes.

## Typed error rule
Throw typed domain errors only — never raw `new Error()`.
The global error middleware maps each error type to the correct HTTP status.
Never catch errors in the controller — let the global handler do it.

## Zod schema rules
- ID fields: `.cuid()` — never plain `.string()`
- Required text: `.min(1)` and `.max(N)` — reject empty and oversized
- Dates: `.datetime()` — enforce ISO 8601
- Partial update schemas: all fields optional, at least one required via `.refine()`
- List query params: coerce numeric strings with `z.coerce.number()`

## Test coverage rule
Every route needs a test for:
- Happy path (correct role, valid input)
- No auth token → 401
- User not in workspace → 403
- User in workspace, wrong role → 403
- Missing required field → 400
- Invalid field format → 400
- Resource not found → 404
- Cross-workspace resource reference → 404
- Conflict where applicable → 409

Seed and clean data per test — never share state between tests.
