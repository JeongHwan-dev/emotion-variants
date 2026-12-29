'use client';

import { ShikiMagicMove } from '@shikijs/magic-move/react';
import { useTheme } from 'fumadocs-ui/provider/base';
import { createHighlighterCoreSync } from 'shiki/core';
import type { HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import tsx from 'shiki/langs/tsx.mjs';
import githubDark from 'shiki/themes/github-dark.mjs';
import githubLight from 'shiki/themes/github-light.mjs';

let highlighter: HighlighterCore | undefined;

function getHighlighter() {
  highlighter ??= createHighlighterCoreSync({
    engine: createJavaScriptRegexEngine(),
    themes: [githubLight, githubDark],
    langs: [tsx],
  });

  return highlighter;
}

/** Animates between code snippets. Browser-only: the theme is unknown on the server. */
export function CodeMorph({ code, duration = 400 }: { code: string; duration?: number }) {
  const { resolvedTheme } = useTheme();

  return (
    <ShikiMagicMove
      key={resolvedTheme}
      lang="tsx"
      theme={resolvedTheme === 'dark' ? 'github-dark' : 'github-light'}
      highlighter={getHighlighter()}
      code={code}
      options={{
        duration,
        stagger: 0,
      }}
      className="!bg-transparent"
    />
  );
}
