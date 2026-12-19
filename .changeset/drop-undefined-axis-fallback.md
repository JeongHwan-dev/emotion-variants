---
'emotion-variants': patch
---

refactor(core): drop the fallback for an undefined variant axis

`EvConfig` already rejects a variant axis set to `undefined`, so `ev()` no longer guards against it at runtime. Untyped callers that pass `variants: { size: undefined }` now get a `TypeError` instead of an axis with no styles.
