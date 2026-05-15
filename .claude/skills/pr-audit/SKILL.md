---
name: pr-audit
description: Full PR audit — runs lint, type-check, tests, and checks code structure, security, and CLAUDE.md rules. ALWAYS invoke this immediately after any PR is created (via GitHub MCP or gh pr create). Also trigger when user says "audit PR", "check PR", "pre-merge check", or "validate PR".
argument-hint: "PR number — leave blank to auto-detect"
---

# PR Audit

When invoked, audit the current PR and post the result as a PR comment.

---

## 1. Find the PR

```bash
gh pr view --json number,title,headRefName,baseRefName
```

If no open PR exists, say: "No open PR found. Create one first, then run /pr-audit."

---

## 2. Get changed files

```bash
gh pr diff <PR_NUMBER>
gh pr view <PR_NUMBER> --json files --jq '.files[].path'
```

---

## 3. Run all checks

Run these in parallel. Capture output and exit code. Don't stop if one fails — run all of them.

```bash
# TypeScript
pnpm type-check 2>&1

# Lint
pnpm lint 2>&1

# Tests + coverage
pnpm test 2>&1
```

Coverage must pass:
- Backend ≥ 80%
- Frontend ≥ 70%

---

## 4. Check code structure

Look at the diff and flag any of these:

**Backend violations**
- Prisma used outside `repositories/` (controllers or services importing Prisma directly)
- Business logic inside a controller (anything beyond parsing req → calling service → returning response)
- `findMany()` with no `take` limit (unbounded query)

**Frontend violations**
- `useEffect` used to fetch data (must use React Query instead)
- `axios.get` / `axios.post` called directly (must go through `src/api/client.ts`)
- Inline styles (`style={{`) instead of Tailwind

---

## 5. Check security

Flag any of these as BLOCKERS:

- `req.body.userId` or `req.params.userId` — userId must always come from `req.user` (JWT)
- A new `POST`/`PATCH`/`PUT`/`DELETE` route missing `authenticate` middleware
- A mutating route missing `validateBody(schema)` middleware
- Hardcoded secrets or tokens in code
- JWT stored in `localStorage` (must use HTTP-only cookie)

```bash
grep -rn "req\.body\.userId\|req\.params\.userId" apps/backend/src/
grep -rn "localStorage.*[Tt]oken\|localStorage.*[Jj]wt" apps/frontend/src/
grep -rEn "(secret|token|password)\s*=\s*['\"][^'\"]{8,}" apps/ packages/ 2>/dev/null | grep -v node_modules | grep -v ".env"
```

---

## 6. Check CLAUDE.md rules

Quickly verify these against the diff:

- [ ] No `any` types in TypeScript
- [ ] All new endpoints return `{ data }` or `{ error }` envelope
- [ ] Commits follow Conventional Commits (`feat:`, `fix:`, `chore:`, etc.)
- [ ] Branch name starts with `feat/`, `fix/`, `chore/`, or `docs/`

---

## 7. Post the result as a PR comment

```bash
gh pr comment <PR_NUMBER> --body "<your report>"
```

---

## Report format

### If everything passed:

```
## PR Audit — PASSED ✓

**CI**
- TypeScript: 0 errors
- Lint: 0 warnings
- Tests: all passed
- Coverage: Backend X% / Frontend Y%

**Code structure:** Clean
**Security:** No issues
**CLAUDE.md:** Compliant

Ready for review.

🤖 Generated with [Claude Code](https://claude.ai/code)
```

### If anything failed:

```
## PR Audit — FAILED (N issues)

**CI**
- TypeScript: ✗ 2 errors
- Lint: ✓
- Tests: ✗ 1 failed
- Coverage: Backend 72% (below 80%) ✗

**Issues to fix:**

1. BLOCKER · `apps/backend/src/controllers/tasks.ts:34`
   userId taken from req.body — use req.user instead

2. BLOCKER · `apps/backend/src/routes/tasks.ts:12`
   POST route missing validateBody middleware

3. FAIL · TypeScript error
   Property 'assigneeId' does not exist on type 'Task'

Fix all BLOCKERs before merging.

🤖 Generated with [Claude Code](https://claude.ai/code)
```

---

## Rules

- Run every check even if an earlier one fails — collect all issues at once.
- BLOCKER = security or CI failure. Must be fixed before merge.
- FAIL = architecture or CLAUDE.md violation. Should be fixed.
- WARNING = hygiene (PR description missing, etc.). Nice to fix.
- Keep the PR comment short — max 5 lines of error output per issue.
