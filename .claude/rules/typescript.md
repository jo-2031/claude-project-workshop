---
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript Rules

- Never use `any` — use `unknown` and narrow, or define a proper interface
- No type assertions (`as X`) unless unavoidable; add a comment explaining why
- All function parameters and return types must be explicitly typed
- Prefer `interface` for object shapes, `type` for unions/intersections
- Import types with `import type` to keep runtime bundles clean
- Shared types live in `packages/types/src/` — never duplicate between apps
- Run `pnpm type-check` before considering any task done
