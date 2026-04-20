---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.spec.ts"
  - "**/*.spec.tsx"
---

# Testing Rules

## Coverage gates
- Backend: ≥ 80% line coverage
- Frontend: ≥ 70% line coverage

## Backend (Jest + Supertest)
- Unit tests: mock repositories, test services in isolation
- Integration tests: Supertest with in-memory SQLite test DB
- Every route needs tests for: success, 401, 403, 400, 404

## Frontend (Vitest + Testing Library)
- Query by role/label — not by class names or test IDs
- Mock all API calls with MSW — never hit a real server
- Test: renders correctly, user interactions, loading state, error state

## General
- No `it.skip` committed to main without a GitHub issue reference
- No `console.log` in test files
- Tests must be deterministic — use `vi.setSystemTime()` / `jest.setSystemTime()` not `Date.now()`
