import { createShikiHighlighter } from 'fumadocs-core/highlight/shiki';
import { createHighlighter } from 'shiki';

export const highlighter = createShikiHighlighter(
  () =>
    createHighlighter({
      themes: [],
      langs: [],
    }),
  {
    themes: {
      light: 'github-light',
      dark: 'github-dark',
    },
    defaultColor: false,
  },
);
