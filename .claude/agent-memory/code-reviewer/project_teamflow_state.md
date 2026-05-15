---
name: TeamFlow codebase state — pre-existing known issues
description: Known bugs and gaps in the TeamFlow codebase that recur across PRs and must be flagged in every review
type: project
---

Zero application test files exist anywhere in apps/backend or apps/frontend as of PR #3 (2026-05-13). CLAUDE.md mandates backend ≥ 80% and frontend ≥ 70% coverage. Every PR is in violation of coverage gates until this is addressed.

**Why:** Tests were never written for the initial codebase; coverage was deferred.

**How to apply:** Flag missing tests as a must-fix on every PR until the test suite is established. Do not let any PR merge that adds new routes without corresponding Supertest integration tests.

Pre-existing security gaps also confirmed in scope:
- `taskRepository.findById` and `commentRepository.findById` fetch by ID alone with no `workspaceId` scope — cross-tenant read vulnerability. Services compensate partially but the repository layer itself is unsafe.
- `projectRepository.findById` also fetches by ID alone.
- `as any` cast in `apps/backend/src/services/auth.ts:39` (jwt expiresIn option).
- `workspaceService.create` is a multi-step write (create workspace + create member) not wrapped in `prisma.$transaction` — partial write bug if the member insert fails.
