Write missing tests for: $ARGUMENTS

Rules:
- Backend files → Jest + Supertest, mock repositories, test services directly
- Frontend files → Vitest + Testing Library, mock API with MSW
- Cover: happy path, validation errors, edge cases
- No `it.skip`, no `console.log`
- Run the tests after writing — they must pass
