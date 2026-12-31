---
'emotion-variants': patch
---

refactor(core): name the branches of the merged variants type

No behavior or public API change. The internal `Merged` type is split into `IsUndeclared`, `MergedAxes`, and `MergedWith`.
