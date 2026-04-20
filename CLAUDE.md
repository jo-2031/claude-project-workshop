# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Project

**TeamFlow** — Collaborative Project & Task Management App.
Full-stack TypeScript: React 18 frontend + Node/Express backend with role-based access control,
real-time updates, and team workspaces.

Full architecture & API reference: [docs/architecture.md](docs/architecture.md)

---

## Stack

| Layer       | Tech                                                                  |
|-------------|-----------------------------------------------------------------------|
| Frontend    | React 18, TypeScript, Vite, Tailwind CSS, React Query v5, Zustand    |
| Backend     | Node.js 20+, Express 5, TypeScript, Prisma ORM, Zod                  |
| Database    | PostgreSQL (prod) / SQLite (dev via Prisma)                           |
| Auth        | JWT (jsonwebtoken), bcrypt, HTTP-only cookies                         |
| API Style   | REST · shared types in `packages/types`                               |
| Testing     | Vitest + Testing Library (frontend) · Jest + Supertest (backend)      |
| Linting     | ESLint + Prettier (shared config `packages/eslint-config`)            |
| Monorepo    | pnpm workspaces                                                       |

---

## Repository Layout

```
.
├── apps/
│   ├── frontend/          # React 18 + Vite + TypeScript
│   │   ├── src/
│   │   │   ├── api/       # typed Axios client + query hooks
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── stores/    # Zustand stores
│   │   │   └── main.tsx
│   │   └── vite.config.ts
│   └── backend/           # Express API server
│       ├── src/
│       │   ├── routes/
│       │   ├── controllers/
│       │   ├── services/
│       │   ├── repositories/
│       │   ├── middleware/
│       │   └── index.ts
│       └── prisma/
│           └── schema.prisma
├── packages/
│   ├── types/             # Shared TS interfaces + Zod schemas
│   └── eslint-config/     # Shared ESLint + Prettier rules
├── docs/
├── .claude/               # Claude Code settings & custom commands
├── pnpm-workspace.yaml
└── CLAUDE.md
```

---

## Environment Setup

```bash
pnpm install

cp apps/backend/.env.example  apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
```

**Backend `.env` required:**
```
DATABASE_URL=file:./dev.db          # SQLite for dev
JWT_SECRET=<32+ byte random string>
JWT_EXPIRES_IN=24h
PORT=3001
FRONTEND_URL=http://localhost:5173
```

**Frontend `.env` required:**
```
VITE_API_BASE_URL=http://localhost:3001/api
```

---

## Commands

### Root (monorepo)
```bash
pnpm dev              # start frontend + backend concurrently
pnpm build            # build all packages
pnpm test             # run all tests
pnpm lint             # lint all packages
pnpm format           # format all packages
pnpm type-check       # tsc --noEmit across all packages
```

### Backend (`apps/backend`)
```bash
pnpm dev              # ts-node-dev → http://localhost:3001
pnpm build            # tsc → dist/
pnpm start            # node dist/index.js

pnpm prisma:migrate   # prisma migrate dev
pnpm prisma:generate  # after schema changes
pnpm prisma:studio    # Prisma Studio GUI
pnpm prisma:seed      # seed dev data

pnpm test             # Jest
pnpm test:watch
pnpm test:cov         # Jest with coverage
```

### Frontend (`apps/frontend`)
```bash
pnpm dev              # Vite → http://localhost:5173
pnpm build            # dist/
pnpm preview

pnpm test             # Vitest
pnpm test:watch
pnpm test:ui          # Vitest browser UI

pnpm lint
pnpm format
pnpm type-check       # tsc --noEmit
```

---

## Architecture Principles

### Shared Types (`packages/types`)
- All request/response shapes live here as TypeScript interfaces + Zod schemas.
- Backend uses Zod schemas for runtime validation; frontend imports the same TS types.
- Never duplicate type definitions between frontend and backend.

### Backend (Layered Architecture)
```
routes → controllers → services → repositories (Prisma)
```
- **Routes:** register middleware + map HTTP verbs to controllers.
- **Controllers:** parse req/res, call services, return typed responses — no business logic.
- **Services:** own business logic, call repositories, throw typed errors.
- **Repositories:** own all Prisma queries — no Prisma calls outside this layer.

Rules:
- Always use `validateBody(schema)` middleware (Zod) before every mutating route handler.
- All protected routes use `authenticate` middleware — never trust `userId` from request body.
- Return `{ data, error }` envelope from all endpoints.
- All datetimes stored as UTC; format only at the client boundary.
- Role checks: `requireRole('ADMIN' | 'MEMBER')` middleware in routes AND re-checked in service layer.

### Frontend Conventions
- All API calls through `src/api/client.ts` — typed Axios instance with JWT interceptor and 401 redirect.
- Server state: React Query v5 (`useQuery` / `useMutation`). No `useEffect` for data fetching.
- Global client state: Zustand stores in `src/stores/`.
- Components in `src/components/` are stateless and reusable; page-level state in `src/pages/`.
- Tailwind only — no inline styles, no separate CSS files.
- Forms: `react-hook-form` + Zod resolver.

### Database
- Dev: SQLite (`apps/backend/dev.db`) — gitignored.
- Prod: `DATABASE_URL=postgresql://...` — Prisma handles the switch transparently.
- Always run `prisma migrate deploy` before starting the server in any environment.
- Never write raw SQL — use Prisma Client exclusively.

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

## RBAC Matrix

| Action                    | ADMIN | MEMBER      |
|---------------------------|-------|-------------|
| Create/delete workspace   | ✓     | ✗           |
| Invite/remove members     | ✓     | ✗           |
| Create/delete project     | ✓     | ✗           |
| Create task               | ✓     | ✓           |
| Update/delete task        | ✓     | own only    |
| Comment on task           | ✓     | ✓           |
| View all tasks in project | ✓     | ✓           |

---

## Testing Strategy

- **Backend unit tests:** mock repositories, test services in isolation.
- **Backend integration tests:** Supertest against an in-memory test DB; cover all routes.
- **Frontend unit tests:** Testing Library; mock API with MSW.
- CI gate: backend coverage ≥ 80%, frontend ≥ 70%, all `type-check` passes.

---

## Security Checklist

- `JWT_SECRET` ≥ 32 random bytes — never hardcode or commit.
- JWT in HTTP-only cookie (not localStorage) — prevents XSS theft.
- Passwords hashed with bcrypt cost 12 — never store plaintext.
- All input validated with Zod before reaching services or DB.
- CORS restricted to `FRONTEND_URL` in prod.
- Prisma parameterises all queries — no string interpolation in DB calls.

---

## Deployment

```bash
# Backend
pnpm --filter backend build
node apps/backend/dist/index.js   # or pm2 / Docker

# Frontend — static files via nginx or CDN
pnpm --filter frontend build      # → apps/frontend/dist/
```
