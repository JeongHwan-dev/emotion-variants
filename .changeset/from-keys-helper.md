---
'emotion-variants': patch
---

refactor(core): build keyed records with one helper

Records built from a list of keys now go through one internal `fromKeys` helper. Behavior and the public API are unchanged.
