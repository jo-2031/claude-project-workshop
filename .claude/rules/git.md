# Git & PR Rules

## Branch naming
- `feat/<short-description>` — new feature
- `fix/<short-description>` — bug fix
- `chore/<short-description>` — tooling, deps, config
- `docs/<short-description>` — documentation only

## Commit messages (Conventional Commits)
- `feat: add task priority field`
- `fix: correct 403 on member task update`
- `chore: upgrade prisma to 5.x`
- `test: add supertest coverage for /tasks route`

## PR rules
- Every PR must pass: `pnpm type-check`, `pnpm lint`, `pnpm test`
- No PR merges without at least one reviewer approval
- Keep PRs focused — one concern per PR
- Never force-push to `main` or `develop`

## Protected
- `main` — production; merges via PR only
- `develop` — integration branch; merges via PR only
