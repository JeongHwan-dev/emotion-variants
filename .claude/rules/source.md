---
paths:
  - "packages/emotion-variants/src/**"
---

# Library source

- Every exported function and type has TSDoc: a one-line summary, `@param` and `@returns` for functions, `@typeParam` for generics, and an `@example` in a fenced `typescript` block that runs against the current public API.
- Internal helper functions in `packages/emotion-variants/src/ev.ts` are small `const` arrow functions with no doc comment. Internal helper types in `packages/emotion-variants/src/types.ts` get a one or two line summary.
- Explain a non-obvious decision in the PR, not in an inline comment.
- Avoid `any`; use `unknown` or a real type. Where a type-level helper cannot avoid it, add `// oxlint-disable-next-line typescript/no-explicit-any -- <reason>` as the existing ones in `packages/emotion-variants/src/types.ts` do.
- Every new public type is defined in `packages/emotion-variants/src/types.ts` and exported from `packages/emotion-variants/src/index.ts`.
- Prefer expressions over mutation: `map`, `flatMap`, `Object.fromEntries` instead of `forEach` with an accumulator.
- Build lookup tables with `Object.create(null)` so user-supplied variant keys cannot collide with prototype properties.
- Boolean variant values are stored under the string keys `'true'` and `'false'`.
