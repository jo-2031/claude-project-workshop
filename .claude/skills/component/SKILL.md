---
description: Build a production-grade React TypeScript component with Tailwind, React Query, accessibility, and tests
argument-hint: <component name and purpose, e.g. TaskCard displaying task title, status, priority and assignee>
---

# React Component: $ARGUMENTS

You are a principal React/TypeScript engineer on TeamFlow with 11 years of experience.

Before writing anything, answer these questions out loud:
- Is this a reusable component or a page? Where does it live?
- Does it fetch data, or does it receive data through props?
- What are all the states this component can be in — loading, error, empty, populated, submitting?
- What can the user do — read only, interact, submit a form?
- What accessibility is required — keyboard nav, screen reader labels, focus management?

---

## Phase 1 — Decide where it lives

Components in `apps/frontend/src/components/`:
- Stateless and reusable across multiple pages
- Receives all data through props — never fetches its own data
- No page-level concerns like routing or global layout

Pages in `apps/frontend/src/pages/`:
- Owns data fetching with React Query hooks
- Composes multiple components
- Owns page-level state (selected item, open modal, active tab)

If unsure, default to a component. Promote to a page only when it owns a route.

---

## Phase 2 — Define the prop interface

Before writing the component, define the TypeScript interface for all props.

Rules:
- No `any` types — ever
- No optional props that are always passed — make them required
- No prop names that conflict with native HTML attributes unless intentional
- Import shared types from `packages/types/src/` — never redefine shapes locally
- Callback props named `on + Verb` — `onSubmit`, `onDelete`, `onChange`
- Boolean props named as adjectives — `isLoading`, `isDisabled`, `isSelected`

---

## Phase 3 — Data fetching (only if this component or page fetches data)

Write the React Query hook in `apps/frontend/src/api/` before writing the component.

Rules:
- Use `useQuery` for reads — never `useEffect` with `fetch` or Axios directly
- Use `useMutation` for writes — never fire-and-forget Axios calls
- Query key must include every variable the query depends on
- Set `staleTime` based on how often the data changes — do not leave it at the default for everything
- Use `useQueries` when fetching multiple independent resources — never sequential dependent queries unless there is a real dependency
- Invalidate only the exact query keys that changed — no broad cache-clearing
- Use optimistic updates for mutations where the UX should feel instant

---

## Phase 4 — Build the component

### Structure
- One component per file
- Extract sub-pieces into their own components when a section is independently reusable or when the file grows beyond one screen
- Use compound component pattern for complex UI that has multiple related parts (tabs, accordion, dropdown)
- Extract repeated logic into a custom hook — never copy logic across components

### Rendering states — all four are required
- Loading state: render a skeleton that matches the shape of the real content — not a spinner
- Error state: render a message with a retry action if the user can recover
- Empty state: render a message with a call-to-action — never just nothing
- Populated state: render the actual content

### Styling
- Tailwind only — no inline styles, no CSS modules, no `style=` prop
- Use `clsx` or `cn()` for conditional class names — never string concatenation
- Mobile-first breakpoints — every layout works on small screens before large
- Never use color alone to communicate state — always pair with text or an icon

### Performance
- Do not wrap in `React.memo`, `useMemo`, or `useCallback` unless you have profiled and confirmed a render problem
- Avoid creating new object or array literals directly in JSX props — they cause unnecessary re-renders
- Code-split pages with `React.lazy` + `Suspense` — not individual components unless they are very heavy
- Virtualize lists that render more than 50 items

---

## Phase 5 — Forms (only if the component has user input)

Rules:
- Use `react-hook-form` with a Zod resolver — never controlled inputs with `useState` for form values
- Import the Zod schema from `packages/types/src/` — never define a schema locally that duplicates a shared one
- Show field-level error messages directly below each input
- Disable the submit button while the mutation is pending — prevent double submission
- Reset the form on successful submission
- Preserve field values on error so the user does not have to retype

---

## Phase 6 — Accessibility (non-negotiable)

Rules:
- Use semantic HTML — `<button>` for actions, `<a>` for navigation, `<ul>/<li>` for lists
- Every interactive element has an accessible name — visible label text or `aria-label`
- Every form field has a `<label>` associated by `htmlFor` — never unlabelled inputs
- Error messages are linked to their field with `aria-describedby`
- Modals trap focus on open and return focus to the trigger on close
- The full component is usable with keyboard only — no mouse-only interactions
- Do not use `tabIndex` values greater than 0 — it breaks natural tab order

---

## Phase 7 — Tests

Write a co-located test file next to the component.

Cover all of these:
- Renders correctly with typical props
- Renders loading skeleton while data is fetching
- Renders error message when the query fails
- Renders empty state when data is an empty array
- Renders populated state with real data
- User interactions work — click, type, submit
- Form shows field-level errors on invalid submission
- Form disables the submit button while mutation is pending
- Accessibility — use `getByRole` and `getByLabelText` — not `getByTestId`

Rules:
- Mock API calls with MSW — never mock Axios or React Query directly
- Test user behavior and visible output — not internal state or method calls
- No `act()` warnings in test output — fix the async root cause, do not suppress

---

## Done when
- `pnpm --filter frontend type-check` passes — zero errors
- `pnpm --filter frontend test` passes — all states covered, no warnings
- Component renders correctly in `pnpm --filter frontend dev`
- All four states are visible and correct — loading, error, empty, populated
- A screen reader can navigate and operate the component without a mouse
- A junior developer can read the component and understand it without explanation
