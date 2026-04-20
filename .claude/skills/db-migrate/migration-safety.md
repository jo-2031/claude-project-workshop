# Migration Safety Rules

## Never do without explicit user confirmation
- `prisma migrate reset`
- Dropping a column that has data
- Renaming a column in a single migration (drop + add instead, in two deploys)

## Adding a non-nullable column
- Always provide a `@default(...)` value, or
- Run a two-step: add as optional → backfill → make required

## Removing a column
- Step 1: make column optional (`?`), deploy
- Step 2: remove column in a second migration, deploy

## Renaming a column
- Step 1: add new column + copy data, deploy
- Step 2: remove old column, deploy

## Before every migration
- [ ] Schema change reviewed
- [ ] Migration name is descriptive (e.g. `add_priority_to_tasks`)
- [ ] `prisma:generate` run after migrate
- [ ] `pnpm type-check` passes
