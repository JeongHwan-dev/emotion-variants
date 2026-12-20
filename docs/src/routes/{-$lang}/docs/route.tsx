import { createFileRoute, Outlet } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import type { SerializedPageTree } from 'fumadocs-core/source/client';
import { useFumadocsLoader } from 'fumadocs-core/source/client';
import { DocsLayout } from 'fumadocs-ui/layouts/spacious';
import type { ReactNode } from 'react';
import { baseOptions } from '@/components/site';
import type { Lang } from '@/lib/i18n';
import { source } from '@/lib/source';

const getTree = createServerFn({
  method: 'GET',
})
  .validator((lang: Lang) => lang)
  .middleware([staticFunctionMiddleware])
  .handler(({ data: lang }) => source.serializePageTree(source.getPageTree(lang)));

export const Route = createFileRoute('/{-$lang}/docs')({
  loader: ({ params }) =>
    getTree({
      data: (params.lang ?? 'en') as Lang,
    }),
  staleTime: Infinity,
  component: Layout,
});

function Layout() {
  const { lang = 'en' } = Route.useParams();

  return (
    <DocsShell lang={lang as Lang} tree={Route.useLoaderData()}>
      <Outlet />
    </DocsShell>
  );
}

function DocsShell({
  lang,
  tree,
  children,
}: {
  lang: Lang;
  tree: SerializedPageTree;
  children: ReactNode;
}) {
  const options = baseOptions(lang);

  const { pageTree } = useFumadocsLoader({
    pageTree: tree,
  });

  return (
    <DocsLayout
      {...options}
      links={options.links?.filter((link) => link.type === 'icon')}
      tree={pageTree}
    >
      {children}
    </DocsLayout>
  );
}
