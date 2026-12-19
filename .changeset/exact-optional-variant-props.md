---
'emotion-variants': patch
---

fix(core): accept undefined variant values under exactOptionalPropertyTypes

With `exactOptionalPropertyTypes` on, forwarding an optional prop as `button({ size: props.size })` was a type error, although `undefined` falls back to the default at runtime.

- Variant props, responsive values, compound conditions, and `defaultVariants` accept an explicit `undefined`.
- `RequiredVariantProps` still rejects `undefined` for the keys it makes required.
