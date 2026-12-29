---
'emotion-variants': minor
---

feat(core): accept serialized styles and arrays as styles

`base`, `slots`, variant values, and the `style` of `compoundVariants` and `compoundSlots` now take the result of Emotion's `css` and an array of styles as well as a style object. The new `EvStyle` type names what they accept.

```ts
const truncate = css`
  overflow: hidden;
  text-overflow: ellipsis;
`;

const label = ev({
  base: [
    truncate,
    {
      padding: '8px',
    },
  ],
});
```
