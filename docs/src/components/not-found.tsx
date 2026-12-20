'use client';

import { useEffect, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { i18n } from '@/lib/i18n';
import type { Lang } from '@/lib/i18n';

function subscribe() {
  return () => {};
}

function pathLang(): Lang {
  const segment = location.pathname.split('/')[1];
  return i18n.languages.find((lang) => lang === segment) ?? 'en';
}

export function LocalizedNotFound({ pages }: { pages: Record<Lang, ReactNode> }) {
  const lang = useSyncExternalStore(subscribe, pathLang, () => 'en' as const);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return pages[lang];
}
