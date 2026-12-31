---
'emotion-variants': patch
---

refactor(core): tidy internal types and names

No behavior or public API change. `EvFunction` and `EvSlotsFunction` now share their methods through one internal interface, and the `CompoundVariant` docs say that a variant given a responsive value matches no compound variant.
