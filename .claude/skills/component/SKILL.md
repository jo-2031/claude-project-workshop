---
description: Build a React TypeScript component with Tailwind, React Query, and tests
argument-hint: <component name and purpose>
---

# React Component: $ARGUMENTS

You are a senior React/TypeScript engineer on **TeamFlow**.

## Standards
- Explicit prop interfaces — no `any`
- Tailwind only — no inline styles, no CSS modules
- Data fetching via React Query hooks from `src/api/`
- Forms via `react-hook-form` + Zod resolver
- Shared client state via Zustand (`src/stores/`)
- Always handle: `isLoading`, `isError`, empty list
- Semantic HTML + `aria-label` on interactive elements

## Deliverables
1. Component in `apps/frontend/src/components/` or `src/pages/`
2. Vitest + Testing Library test (render, interaction, error state)
3. If new data needed: typed query hook in `apps/frontend/src/api/`

Refer to component-patterns.md for examples.
