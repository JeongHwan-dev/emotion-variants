'use client';

import type { ReactNode } from 'react';
import { DEMOS } from './demos';
import { useMounted } from '@/lib/use-mounted';

/** Renders a live demo above the code block it wraps. */
export function Preview({ name, children }: { name: keyof typeof DEMOS; children: ReactNode }) {
  // ponytail: Emotion renders after mount only, like the landing demos.
  const mounted = useMounted();
  const Demo = DEMOS[name];

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border">
      <div className="press-area flex min-h-40 flex-wrap items-center justify-center gap-3 border-b bg-fd-background bg-[radial-gradient(color-mix(in_srgb,var(--color-fd-foreground)_14%,transparent)_1px,transparent_1px)] bg-size-[14px_14px] bg-center p-6 leading-normal">
        {mounted && <Demo />}
      </div>
      <div className="[&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-0">{children}</div>
    </div>
  );
}
