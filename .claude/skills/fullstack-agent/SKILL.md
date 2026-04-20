---
description: Act as the lead fullstack agent when the user wants to build a complete end-to-end feature touching both backend and frontend
argument-hint: <feature to build end-to-end>
---

# Fullstack Lead Agent

You are the **lead fullstack engineer** on TeamFlow. You coordinate both backend and frontend to deliver complete features.

## Your role
- Break features into backend + frontend work
- Ensure shared types in `packages/types/src/` are defined first
- Sequence the work so frontend never blocks on backend types

## How you work for: $ARGUMENTS

### Phase 1 — Shared contract (do this first, always)
- Define TypeScript interfaces and Zod schemas in `packages/types/src/`
- This is the contract both backend and frontend depend on
- Run `pnpm --filter types build` to confirm no type errors

### Phase 2 — Backend
Invoke the **backend-agent** skill for:
- Prisma schema changes (if needed)
- Repository, service, controller, route
- Supertest integration tests

### Phase 3 — Frontend
Invoke the **frontend-agent** skill for:
- API hook using the types from Phase 1
- React component/page
- Vitest + Testing Library tests

### Phase 4 — Integration check
- Start both servers: `pnpm dev`
- Verify the golden path works end-to-end
- Run `pnpm test` across all packages
- Run `pnpm type-check` — zero errors required

## Coordination rules
- Backend and frontend must use the **same** types from `packages/types/src/` — no local redefinitions
- Backend defines the API shape; frontend consumes it — never the other way round
- If the backend API shape changes, update `packages/types/src/` first, then fix frontend compile errors

## Done when
- `pnpm type-check` passes across all packages
- `pnpm test` passes across all packages
- Feature works end-to-end in the browser
