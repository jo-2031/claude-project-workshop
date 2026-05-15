Write a pull request description for the current branch.

---

## Step 1 — Gather context
Run these in order:
1. `git diff main...HEAD --stat` — see which files changed and how many lines
2. `git log main...HEAD --oneline` — see the commits and their messages
3. For any frontend file changes, note which pages or components were affected
4. For any backend file changes, note which routes, services, or models were affected
5. For any `packages/types/src/` changes, note which types changed — these affect both apps

## Step 2 — Identify the purpose
Classify the change:
- **feat** — new capability the user didn't have before
- **fix** — something broken is now working
- **refactor** — internal improvement with no behaviour change
- **chore** — tooling, config, dependencies
- **docs** — documentation only

## Step 3 — Write the PR title
Format: `type: short description of the change in present tense`
Examples:
- `feat: add Kanban board with task status columns`
- `fix: scope task queries by workspaceId to prevent cross-tenant leak`
- `refactor: replace raw Error throws with typed domain errors`

Keep it under 72 characters. No trailing punctuation.

## Step 4 — Write the PR body
Use this exact structure:

---

## What changed
- [bullet point: the most important change and WHY it was needed]
- [bullet point: second change if there is one]
- [bullet point: third change if there is one — max 4 bullets]

Focus on WHY, not WHAT. The diff shows what changed. The description explains the reasoning.

## How to test
Step-by-step instructions for the reviewer to verify the change works:
1. [concrete action]
2. [what to expect]
3. [edge case to check if applicable]

## Screenshots
[Add before/after screenshots here if any frontend files changed]

## Checklist
- [ ] `pnpm type-check` passes — zero errors
- [ ] `pnpm test` passes across all packages
- [ ] `pnpm lint` passes — no warnings
- [ ] No `any` types introduced
- [ ] No secrets or credentials committed

---

## Step 5 — Create the PR
Run:
```
gh pr create --title "<title>" --body "<body>" --base main --head <current-branch>
```

Keep the full description under 300 words. No filler phrases like "This PR..." or "In this change...".
Start bullets with a verb: "Add", "Fix", "Remove", "Update", "Extract".
