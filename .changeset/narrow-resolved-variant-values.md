---
'emotion-variants': patch
---

refactor(core): narrow resolved variant values with a type guard

No behavior change. The import of Emotion's `css` is aliased so it no longer shadows the `createClassName(css)` parameter.
