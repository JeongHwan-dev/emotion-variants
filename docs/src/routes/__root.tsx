import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router';
import { useEffect } from 'react';
import { NotFoundPage, SiteProvider, WORD_BREAK } from '@/components/site';
import css from '@/global.css?url';
import { pathLang } from '@/lib/site';
import { useMounted } from '@/lib/use-mounted';

// URLs from before the move to Fumadocs are still linked from READMEs published to npm, so the
// 404 page sends them to their new pages.
const MOVED: Record<string, string> = {
  '/intro': 'introduction',
  '/installation': 'installation',
  '/getting-started': 'quick-start',
  '/core-concepts': 'variants',
  '/recipes/compound-variants': 'compound-variants',
  '/recipes/default-variants': 'default-variants',
  '/recipes/overrides': 'overrides',
  '/recipes/typed-props': 'typescript',
  '/recipes/slots': 'slots',
  '/recipes/extend': 'extending',
  '/recipes/responsive': 'responsive',
  '/reference/ev': 'ev',
  '/reference/create-ev': 'create-ev',
  '/reference/types': 'types',
  '/migration': 'migration',
};

function movedTo(pathname: string) {
  const path = pathname.replace(/(\/|\.html)$/, '');
  const ko = path === '/ko' || path.startsWith('/ko/') ? '/ko' : '';
  const slug = MOVED[path.slice(ko.length)];

  return slug && `${ko}/docs/${slug}/`;
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        name: 'theme-color',
        content: '#d36ac2',
      },
      {
        title: 'Page not found',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: css,
      },
      {
        rel: 'icon',
        href: '/logo.svg',
      },
    ],
  }),
  component: Root,
  notFoundComponent: NotFound,
});

function Root() {
  const lang = useRouterState({
    select: (state) => pathLang(state.location.pathname),
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      {/* `keep-all` would leave Japanese and Chinese, written without spaces, no break points. */}
      <body
        className={`flex min-h-screen flex-col ${WORD_BREAK[lang] ?? ''}`}
        suppressHydrationWarning
      >
        <SiteProvider lang={lang}>
          <Outlet />
        </SiteProvider>
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const navigate = useNavigate();
  const mounted = useMounted();
  const moved = movedTo(pathname);

  useEffect(() => {
    if (!moved) return;

    void navigate({
      href: `${moved}${location.hash}`,
      replace: true,
    });
  }, [moved, navigate]);

  return moved || !mounted ? null : <NotFoundPage lang={pathLang(pathname)} />;
}
