---
'emotion-variants': patch
---

Fix three edge cases: a compound condition whose value is `undefined` is now ignored instead of never matching, `variants()` returns a copy so changing it no longer affects the function, and `className()` returns an empty string instead of `css-0` when no style applies.
