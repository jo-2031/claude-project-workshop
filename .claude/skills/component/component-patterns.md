# Component Patterns — TeamFlow

## Component vs Page rule
A component receives data through props and never fetches its own data.
A page owns data fetching, composes components, and maps to a route.
When in doubt, start as a component and promote to a page only when it owns a route.

## Prop interface rule
Define the TypeScript interface before writing the component.
All shared data shapes come from `packages/types/src/` — never redefine locally.
No `any` types. Callbacks named `on + Verb`. Booleans named as adjectives.

## Four required render states
Every component that depends on data must handle all four states:
- Loading — skeleton matching the shape of real content, not a spinner
- Error — message with a retry action the user can take
- Empty — message with a call-to-action, never just blank space
- Populated — the actual content

Missing any one of these is an incomplete component.

## Data fetching rule
All server data comes from React Query hooks in `src/api/`.
Never use `useEffect` to fetch data.
Never call Axios directly inside a component.
`useQuery` for reads, `useMutation` for writes.

## Query key rule
The query key must include every variable the query depends on.
If the query changes when a prop changes, that prop must be in the key.
A stale key is a stale cache — it shows the wrong data silently.

## staleTime rule
Do not leave `staleTime` at the default zero for every query.
Zero means refetch on every focus — unnecessary for data that changes rarely.
Set `staleTime` based on how often the data actually changes:
- Real-time data: 0
- Task lists: 30 seconds
- User profile or workspace config: 5 minutes

## Mutation rule
Invalidate only the query keys that changed after a mutation — not everything.
Use optimistic updates when the user needs instant feedback.
Disable the submit button while the mutation is in a pending state.

## Styling rule
Tailwind only. No inline styles. No CSS modules. No `style=` prop.
Use `clsx` or `cn()` for conditional class names.
Mobile-first — small screen layout before large screen layout.
Never use color alone to show state — pair with text or an icon.

## Performance rule
Do not memoize until you have profiled and found a real problem.
Avoid object and array literals directly in JSX props — they re-create on every render.
Virtualize lists with more than 50 items.
Code-split pages with `React.lazy` — not small components.

## Form rule
Use `react-hook-form` with a Zod resolver from `packages/types/src/`.
Never manage form values with `useState`.
Show errors below the field they belong to, linked with `aria-describedby`.
Reset on success, preserve values on error.

## Accessibility rule
Semantic HTML first — `<button>` for actions, `<a>` for navigation.
Every interactive element has an accessible name — visible label or `aria-label`.
Every form field has a `<label>` associated by `htmlFor`.
Modals trap focus on open and return focus to the trigger on close.
Keyboard-only navigation must work for every interaction.

## Test rule
Mock the API with MSW — never mock React Query or Axios directly.
Test visible behavior — what the user sees and can do.
Cover loading, error, empty, and populated states.
Use `getByRole` and `getByLabelText` — avoid `getByTestId`.
No `act()` warnings — fix the async root cause.

## File location rule
Components → `apps/frontend/src/components/ComponentName.tsx`
Pages → `apps/frontend/src/pages/PageName.tsx`
API hooks → `apps/frontend/src/api/useResourceName.ts`
Tests → co-located next to the component as `ComponentName.test.tsx`
