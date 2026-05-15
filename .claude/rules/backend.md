---
paths:
  - "apps/backend/**"
---

# Backend Rules — TeamFlow

## Architecture — layered only, no exceptions
```
routes → controllers → services → repositories
```
- Routes: register middleware chain, map HTTP verbs to controllers — nothing else
- Controllers: parse req/res, call one service method, return response — no logic
- Services: own all business logic, RBAC checks, typed error throws — no Prisma calls
- Repositories: own all Prisma queries — no business logic, no HTTP concerns

Violations to always flag and fix:
- Prisma call in a service or controller → move to repository
- Business logic in a controller → move to service
- HTTP status decision in a service → let the error handler map it
- A service calling another service → extract shared logic to a utility function

## Authentication and RBAC
- Every protected route must use `authenticate` middleware — no exceptions
- Role checks use `requireRole('ADMIN' | 'MEMBER')` middleware in routes
- RBAC must also be re-checked in the service layer — route middleware alone is not a security boundary
- Never trust `userId` from `req.body` or `req.params` — always use the `userId` set by JWT middleware on `req`
- RBAC check order in every service: verify membership first → fetch resource → check ownership or role

## Input validation
- Every mutating route (POST, PATCH, PUT) must use `validateBody(zodSchema)` before the controller
- Zod schemas live in `packages/types/src/` — never define schemas locally in backend files
- ID fields use `z.string()` — Prisma uses cuid, not uuid

## Response envelope — always this shape, no exceptions
- Success: `{ data: T, error: null }` — status 200 or 201
- Created: `{ data: T, error: null }` — status 201
- Deleted: no body — status 204
- Error: `{ data: null, error: string }` — with correct HTTP status

HTTP status codes:
- 400 — invalid input, Zod validation failure
- 401 — missing or expired auth token
- 403 — authenticated but not authorised (not a member, wrong role, not owner)
- 404 — resource not found or belongs to another workspace
- 409 — conflict (duplicate email, duplicate membership)

Never expose Prisma error messages, stack traces, or internal details to the client.

## Multi-tenancy — non-negotiable
- Every query on a workspace-scoped resource must filter by `workspaceId`
- `findUnique({ where: { id } })` on any scoped model is a cross-tenant data leak — always add `workspaceId` to the filter
- Never return a resource to a user who is not a member of its workspace

## Error handling
- Throw named errors only: `new Error('Not found')`, `new Error('Forbidden')`, `new Error('Admin access required')`
- Never throw a vague `new Error('Something went wrong')`
- The global `errorHandler` middleware maps error message strings to HTTP status codes
- Controllers must pass errors to `next(err)` — never catch errors in controllers

## Database
- All Prisma queries in `apps/backend/src/repositories/` only
- Every list query must have a `take` limit — never unbounded `findMany()`
- Multi-step writes use `prisma.$transaction` — no partial writes
- Never write raw SQL — Prisma Client only
- All datetimes stored and returned as UTC ISO 8601 strings
- Use `@@index` on every foreign key field and every field used in WHERE or ORDER BY

## Security
- JWT secret from `process.env.JWT_SECRET` only — never hardcoded
- Passwords hashed with bcrypt cost 12 — never stored plaintext
- Never log passwords, tokens, or PII — log IDs and event names only
- CORS restricted to `process.env.FRONTEND_URL` — not wildcard `*` in production
