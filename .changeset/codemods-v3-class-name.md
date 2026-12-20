---
'@emotion-variants/codemods': minor
---

feat(codemods): add the v3 class-name codemod

`npx @emotion-variants/codemods v3-class-name <path...> --helpers <module>` rewrites the v2 class-name API to the v3 helpers.

- `button.className(variants)` becomes `className(button, variants)`.
- `button.classNames` becomes `classNameMap(button)`.
- The `EvClassNames` type becomes `EvClassNameMap`.
- `--helpers` names the module that exports the `createClassName(css)` result. The codemod imports the helpers from it and does not create it.
