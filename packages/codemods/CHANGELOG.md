# @emotion-variants/codemods

## 0.1.0

### Minor Changes

- [#112](https://github.com/JeongHwan-dev/emotion-variants/pull/112) [`d68806e`](https://github.com/JeongHwan-dev/emotion-variants/commit/d68806e8ef6bbf8babc4d22c902687d7397c7ef0) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(codemods): add the v3 class-name codemod
  
  `npx @emotion-variants/codemods v3-class-name <path...> --helpers <module>` rewrites the v2 class-name API to the v3 helpers.
  
  - `button.className(variants)` becomes `className(button, variants)`.
  - `button.classNames` becomes `classNameMap(button)`.
  - The `EvClassNames` type becomes `EvClassNameMap`.
  - `--helpers` names the module that exports the `createClassName(css)` result. The codemod imports the helpers from it and does not create it.
