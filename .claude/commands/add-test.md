Write missing tests for: $ARGUMENTS

---

## Step 1 — Read the file being tested
Read the target file completely before writing a single test.
Identify every:
- Function or method
- Branch (if/else, switch, ternary)
- Error path (what can be thrown or rejected)
- Edge case (empty input, null, zero, max length)

## Step 2 — Identify the test type

**If the target is a backend service file** (`apps/backend/src/services/`):
- Write unit tests with mocked repositories
- Test every branch: membership missing, resource missing, wrong role, success
- Every typed error that can be thrown must have a test

**If the target is a backend route** (`apps/backend/src/routes/`) or controller:
- Write Supertest integration tests against a real in-memory SQLite DB
- Cover: 200/201 success, 401 no token, 403 wrong role or not a member, 400 invalid input, 404 not found
- Seed test data in `beforeEach`, clean in `afterEach`

**If the target is a frontend component or page** (`apps/frontend/src/`):
- Write Vitest + Testing Library tests co-located next to the component
- Mock HTTP with MSW — never mock Axios or React Query directly
- Cover: loading state, error state, empty state, populated state, user interactions

**If the target is a shared type or Zod schema** (`packages/types/src/`):
- Write unit tests validating correct data passes and invalid data fails
- Test every field: required, optional, min/max length, enum values, ID format

## Step 3 — Write the tests

Backend service rules:
- Mock repositories at the module level
- Reset mocks in `beforeEach`
- Assert both the return value and the correct mock was called with the right arguments
- Use `expect(...).rejects.toThrow(...)` for error cases

Backend route integration rules:
- Use `supertest(app)` — real HTTP, real DB
- Seed with a helper that creates workspace + admin + member + project + task
- Sign real JWTs with the test JWT secret — no hardcoded tokens
- Assert status code, response envelope shape, and key data fields

Frontend component rules:
- Wrap renders in a `TestProviders` component that provides React Query client and Router
- Use `userEvent` not `fireEvent`
- Use `getByRole`, `getByLabelText`, `getByText` — never `getByTestId`
- For mutations: trigger the action, verify MSW received the request, verify the UI updated
- For forms: test valid submit, invalid submit (error messages visible), submit button disabled while pending

## Step 4 — Naming rules
Test names describe the scenario, not the implementation:
- `it('returns 403 when MEMBER tries to delete a task they do not own')`
- `it('shows empty state message when task list is empty')`
- `it('disables submit button while mutation is pending')`

Not:
- `it('works correctly')`
- `it('handles error')`

## Step 5 — Run and verify
Run the tests after writing:
- Backend: `pnpm --filter backend test`
- Frontend: `pnpm --filter frontend test`

All new tests must pass.
Fix any `act()` warnings in frontend tests — do not suppress them.
No `it.skip` or `console.log` in the committed tests.

## Done when
All tests pass, no warnings in output, and every branch in the target file is covered.
