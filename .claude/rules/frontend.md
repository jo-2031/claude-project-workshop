---
paths:
  - "apps/frontend/**"
---

# Frontend Rules

## Data Fetching
- All server state via React Query (`useQuery` / `useMutation`) — no `useEffect` for fetching
- All API calls through `src/api/client.ts` — never raw fetch/axios elsewhere

## State
- Server state → React Query cache
- Shared client state → Zustand store in `src/stores/`
- Local UI state → `useState` inside the component

## Components
- Components in `src/components/` must be stateless and reusable
- Page-level state and data fetching live in `src/pages/`
- Always handle `isLoading`, `isError`, and empty list states

## Styling
- Tailwind CSS only — no inline styles, no CSS modules, no separate `.css` files

## Forms
- All forms use `react-hook-form` with a Zod resolver
- Show field-level validation errors beneath each input

## Accessibility
- Semantic HTML (`button`, `nav`, `main`, `section`)
- Interactive elements must have `aria-label` or visible label text
