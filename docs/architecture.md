# TeamFlow Architecture

## Diagram

![TeamFlow Architecture](architecture.png)

Open [architecture.drawio](architecture.drawio) in [draw.io](https://app.diagrams.net) (or the VS Code draw.io extension) to see the full visual architecture.

The diagram covers: Browser → Frontend layers → REST API → Backend layers (Routes → Middleware → Controllers → Services → Repositories) → Database, plus shared types and MCP servers.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Query v5, Zustand |
| Backend | Node.js 20+, Express 5, TypeScript, Prisma ORM, Zod |
| Database | PostgreSQL (prod) / SQLite (dev) |
| Auth | JWT, bcrypt, HTTP-only cookies |
| API | REST — shared types in `packages/types` |
| Testing | Vitest + Testing Library (frontend) · Jest + Supertest (backend) |
| Linting | ESLint + Prettier |
| Monorepo | pnpm workspaces |

---

## Backend Layer Order

Every request flows through these layers in order — never skip or mix them:

```
route → controller → service → repository → database
```

**Route** — registers middleware and maps HTTP verbs to controllers. No logic.

**Controller** — parses `req`/`res`, calls one service method, returns the response. No business logic.

**Service** — owns all business logic and RBAC checks. Throws typed errors. Never calls Prisma directly.

**Repository** — owns all Prisma queries. No business logic. No HTTP concerns.

---

## Middleware Order

Every protected route must follow this exact order:

```
authenticate → requireRole → validateBody → controller
```

- `authenticate` — verifies JWT, sets `req.userId`. Required on every protected route.
- `requireRole('ADMIN')` — checks workspace role. Only when a role is required.
- `validateBody(schema)` — validates request body with Zod. Required on every POST/PATCH/PUT.

---

## RBAC Rules

- `userId` always comes from `req.user` (set by JWT middleware) — never from `req.body` or `req.params`
- Route middleware checks role — service layer must also re-check independently
- RBAC check order inside every service: verify membership → fetch resource → check ownership or role

### RBAC Matrix

| Action | ADMIN | MEMBER |
|---|---|---|
| Create/delete workspace | ✓ | ✗ |
| Invite/remove members | ✓ | ✗ |
| Create/delete project | ✓ | ✗ |
| Create task | ✓ | ✓ |
| Update/delete task | ✓ | own only |
| Comment on task | ✓ | ✓ |
| View all tasks in project | ✓ | ✓ |

---

## API Response Envelope

Every endpoint returns this exact shape — no exceptions:

```json
// Success
{ "data": <result>, "error": null }

// Error
{ "data": null, "error": "message" }
```

HTTP status codes:
- `200` — success
- `201` — resource created
- `204` — deleted (no body)
- `400` — bad input (Zod validation)
- `401` — not authenticated
- `403` — not authorized (wrong role or not a member)
- `404` — not found or belongs to another workspace
- `409` — conflict (duplicate)

---

## Shared Types

All TypeScript interfaces and Zod schemas live in `packages/types/src/`.

- Backend uses Zod schemas for runtime validation
- Frontend imports the same TypeScript types
- Never define types locally in backend or frontend — always use the shared package
- Run `pnpm --filter types build` after any type change

---

## Frontend Conventions

- All API calls go through `src/api/client.ts` — typed Axios instance with JWT interceptor
- Server state: React Query v5 (`useQuery` / `useMutation`) — no `useEffect` for data fetching
- Global client state: Zustand stores in `src/stores/`
- Components in `src/components/` are stateless and reusable
- Page-level state lives in `src/pages/`
- Tailwind only — no inline styles, no CSS files
- Forms: `react-hook-form` + Zod resolver

---

## Database Rules

- Dev: SQLite (`apps/backend/dev.db`) — gitignored
- Prod: PostgreSQL via `DATABASE_URL`
- Never write raw SQL — Prisma Client only
- All Prisma queries inside `repositories/` only
- Every list query must have a `take` limit — no unbounded `findMany()`
- Every workspace-scoped resource must filter by `workspaceId` — never fetch by ID alone
- Multi-step writes use `prisma.$transaction`
- Add `@@index` on every foreign key and every field used in WHERE or ORDER BY

---

## Domain Model

```
User          id · email · name · passwordHash · globalRole · createdAt
Workspace     id · name · ownerId · createdAt
Member        workspaceId · userId · role (ADMIN | MEMBER)
Project       id · name · description · workspaceId · status · createdAt
Task          id · title · description · projectId · assigneeId
              status (TODO | IN_PROGRESS | DONE) · priority (LOW | MEDIUM | HIGH)
              dueDate · createdAt
Comment       id · body · taskId · authorId · createdAt
Label         id · name · color · workspaceId
TaskLabel     taskId · labelId
```

---

## Security Rules

- JWT secret from `process.env.JWT_SECRET` only — never hardcoded
- JWT stored in HTTP-only cookie — never localStorage
- Passwords hashed with bcrypt cost 12 — never stored plaintext
- All input validated with Zod before reaching services or DB
- CORS restricted to `FRONTEND_URL` — not wildcard `*` in prod
- Never log passwords, tokens, or PII — log IDs and event names only
- Never expose Prisma errors or stack traces to the client

---

## Testing Strategy

- Backend unit tests: mock repositories, test services in isolation
- Backend integration tests: Supertest against in-memory test DB — cover all routes
- Frontend unit tests: Testing Library, mock API with MSW
- Coverage gates: backend ≥ 80%, frontend ≥ 70%

Every route needs tests for: happy path, 400, 401, 403, 404 — minimum.

---

## Environment Setup

```bash
pnpm install
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
```

Backend `.env` required:
```
DATABASE_URL=file:./dev.db
JWT_SECRET=<32+ byte random string>
JWT_EXPIRES_IN=24h
PORT=3001
FRONTEND_URL=http://localhost:5173
```

Frontend `.env` required:
```
VITE_API_BASE_URL=http://localhost:3001/api
```

---

## Common Commands

```bash
# Root
pnpm dev          # start frontend + backend
pnpm build        # build all packages
pnpm test         # run all tests
pnpm lint         # lint all packages
pnpm type-check   # TypeScript check across all packages

# Backend only
pnpm --filter backend prisma:migrate
pnpm --filter backend prisma:generate
pnpm --filter backend test

# Frontend only
pnpm --filter frontend dev
pnpm --filter frontend test
```
