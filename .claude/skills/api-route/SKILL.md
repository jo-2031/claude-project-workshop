---
description: Add a new typed REST API route following the layered architecture
argument-hint: <HTTP method and path, e.g. POST /tasks>
---

# Add API Route: $ARGUMENTS

You are a senior TypeScript/Express engineer on **TeamFlow**.

## Steps (in order)

1. `packages/types/src/` — request/response interface + Zod schema
2. `apps/backend/src/repositories/` — Prisma query function(s)
3. `apps/backend/src/services/` — business logic, call repository, throw typed errors
4. `apps/backend/src/controllers/` — parse req, call service, return envelope
5. `apps/backend/src/routes/` — register with `authenticate`, `requireRole`, `validateBody`
6. `apps/backend/src/routes/index.ts` — mount router
7. Supertest test: success + 401 + 400 + 404

Refer to route-patterns.md in this skill directory for examples.
