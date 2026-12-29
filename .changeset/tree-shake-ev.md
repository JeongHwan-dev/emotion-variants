---
'emotion-variants': patch
---

perf(core): let bundlers drop `ev` when it is not imported

A bundle that imports only `createClassName` no longer includes the `ev` implementation.
