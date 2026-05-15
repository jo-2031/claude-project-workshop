# CLAUDE.md

## Project

**TeamFlow** — Collaborative Project & Task Management App.
Full-stack TypeScript monorepo: React 18 frontend + Node/Express backend.

Full architecture, stack, domain model, API rules, and setup: [docs/architecture.md](docs/architecture.md)

---

## How the backend works

Requests always flow in this order — never skip layers:

```
route → controller → service → repository → database
```

Middleware order on every protected route:
```
authenticate → requireRole → validateBody → controller
```

---

## Non-negotiable rules

**Auth**
- `userId` always from `req.user` — never from `req.body` or `req.params`
- Re-check RBAC in the service layer — route middleware alone is not enough

**Validation**
- Every POST/PATCH/PUT needs `validateBody(zodSchema)` middleware
- All Zod schemas live in `packages/types/src/` — never define them locally

**Database**
- All Prisma calls inside `repositories/` only — nowhere else
- Every list query needs a `take` limit — no unbounded `findMany()`
- Every workspace-scoped query filters by `workspaceId` — fetching by ID alone is a cross-tenant leak

**Response shape — always this, no exceptions**
```json
{ "data": <result>, "error": null }   // success
{ "data": null, "error": "message" }  // error
```

**TypeScript**
- No `any` types — ever
- Run `pnpm type-check` before considering anything done

---

## Git & PR rules

Branch names: `feat/`, `fix/`, `chore/`, `docs/`

Commit format:
```
feat: add task priority field
fix: correct 403 on member task update
chore: upgrade prisma to 5.x
```

Every PR must pass: `pnpm type-check`, `pnpm lint`, `pnpm test`

Never force-push to `main` or `develop`.

---

## Testing

- Backend coverage ≥ 80%, frontend coverage ≥ 70%
- Every route needs tests for: happy path, 400, 401, 403, 404
- Backend tests use Supertest against a real test DB — no mocking repositories
- Frontend tests use Testing Library + MSW — no mocking Axios directly
