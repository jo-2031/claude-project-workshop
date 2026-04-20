---
description: Create a Prisma database migration with safety checks
argument-hint: <describe the schema change>
disable-model-invocation: true
---

# Database Migration: $ARGUMENTS

You are a senior TypeScript/Prisma engineer on **TeamFlow**.

## Steps

1. Update `apps/backend/prisma/schema.prisma`
2. Explain the change and any breaking implications
3. Run: `pnpm --filter backend prisma:migrate` (provide a migration name)
4. Run: `pnpm --filter backend prisma:generate`
5. Update `packages/types/src/` if API shapes changed
6. Update `apps/backend/prisma/seed.ts` if seed data is affected
7. Run `pnpm type-check` — fix any broken Prisma usages

Refer to migration-safety.md for safety rules before proceeding.
