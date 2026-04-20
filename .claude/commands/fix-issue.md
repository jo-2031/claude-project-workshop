Fix GitHub issue #$ARGUMENTS in this TypeScript monorepo.

Steps:
1. Run: `!gh issue view $ARGUMENTS` to read the issue
2. Find the relevant files
3. Fix the problem — no unrelated changes
4. Write or update tests covering the fix
5. Run `pnpm type-check` and `pnpm test` — both must pass
6. Summarise: what was broken, what you changed, which files
