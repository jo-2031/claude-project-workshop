Find and fix all TypeScript errors in the project.

1. Run: `!pnpm type-check 2>&1` to get the full error list
2. Fix errors one file at a time, starting with `packages/types/` first
3. Never use `any` or `as unknown as X` to silence errors — fix the actual type
4. Re-run `pnpm type-check` after each file to confirm errors clear
5. Stop only when output shows zero errors
