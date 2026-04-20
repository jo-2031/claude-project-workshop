---
paths:
  - "apps/backend/**"
---

# Backend Rules

## Architecture
- Layered only: `routes → controllers → services → repositories`
- Prisma queries only in `repositories/` — never in services or controllers
- Business logic only in `services/` — never in controllers
- Controllers only parse req/res and delegate to services

## Auth & Security
- Every protected route must use `authenticate` middleware
- Role checks via `requireRole('ADMIN' | 'MEMBER')` — never inline in controllers
- Never trust `userId` from request body — always from `req.user` (set by JWT middleware)
- All mutating routes must use `validateBody(zodSchema)` middleware

## Responses
- Always return `{ data }` on success or `{ error: { message, code } }` on failure
- HTTP 400 = validation, 401 = unauthenticated, 403 = forbidden, 404 = not found, 500 = unexpected
- Never let Prisma or internal errors bubble raw to the client

## Data
- All datetimes stored and returned as UTC ISO 8601 strings
- Never write raw SQL — Prisma Client only
