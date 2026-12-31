---
'emotion-variants': patch
---

refactor(core): move variant resolution out of define

No behavior or public API change. `resolve`, `stylesOf`, `atBreakpoint`, and `cellsOf` are now module-level functions that take the stored internals of an `ev()` result.
