import { createFileRoute, notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import Link from 'fumadocs-core/link';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  EditOnGitHub,
  MarkdownCopyButton,
  PageLastUpdate,
} from 'fumadocs-ui/layouts/spacious/page';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { lazy, Suspense, use } from 'react';
import type { ComponentProps } from 'react';
import { OpenMenu } from '@/components/open-menu';
import { Preview } from '@/components/preview';
import { docsHead, docsPrefix, i18nUI, JsonLd } from '@/components/site';
import type { DocsPageData } from '@/components/site';
import type { Lang } from '@/lib/i18n';
import { markdownUrl } from '@/lib/markdown';
import { alternateLanguages, GITHUB, SITE } from '@/lib/site';
import { docsClient, source } from '@/lib/source';

const LazyEvPlayground = lazy(() =>
  import('@/components/sandpack').then((module) => ({
    default: module.EvPlayground,
  })),
);

const getPage = createServerFn({
  method: 'GET',
})
  .validator((data: { lang: Lang; slugs: string[] }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(({ data: { lang, slugs } }): DocsPageData => {
    const page = source.getPage(slugs, lang);

    if (!page) {
      throw notFound();
    }

    return {
      path: page.path,
      url: page.url,
      title: page.data.title,
      description: page.data.description,
      lastModified: page.data.lastModified?.toISOString(),
      alternates: alternateLanguages((l) => source.getPage(slugs, l)?.url),
    };
  });

export const Route = createFileRoute('/{-$lang}/docs/$')({
  loader: async ({ params }) => {
    const lang = (params.lang ?? 'en') as Lang;
    const slugs = params._splat?.split('/').filter(Boolean) ?? [];
    const doc = docsClient.getPage(`${lang}/${slugs.join('/')}.mdx`);

    if (!doc) {
      throw notFound();
    }

    const page = await getPage({
      data: {
        lang,
        slugs,
      },
    });

    await doc.preload();

    return page;
  },
  head: ({ params, loaderData }) =>
    loaderData ? docsHead((params.lang ?? 'en') as Lang, loaderData) : {},
  component: Page,
});

function Page() {
  const { lang = 'en' } = Route.useParams();

  return (
    <Suspense>
      <DocsPageView lang={lang as Lang} page={Route.useLoaderData()} />
    </Suspense>
  );
}

function EvPlayground() {
  return (
    <Suspense fallback={<div className="min-h-[420px]" />}>
      <LazyEvPlayground />
    </Suspense>
  );
}

function DocLink({ href, ...props }: ComponentProps<'a'>) {
  const { locale = 'en' } = useI18n();

  return (
    <Link href={href?.replace(/^\.\/([\w-]+)\.mdx/, `${docsPrefix(locale)}/docs/$1/`)} {...props} />
  );
}

function DocsPageView({ lang, page }: { lang: Lang; page: DocsPageData }) {
  const doc = docsClient.getPage(page.path);

  if (!doc) {
    throw new Error(`[docs] No compiled page for ${page.path}.`);
  }

  const { toc } = use(doc.load());
  const MDX = doc.body;
  const markdown = markdownUrl(page);

  return (
    <DocsPage toc={toc}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: page.title,
          description: page.description,
          url: `${SITE}${page.url}/`,
          inLanguage: lang,
          dateModified: page.lastModified,
          isPartOf: {
            '@type': 'WebSite',
            name: 'Emotion Variants',
            url: SITE,
          },
        }}
      />
      <DocsTitle>{page.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.description}</DocsDescription>
      <div className="flex flex-row items-center gap-2 border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdown} />
        <OpenMenu
          label={(key) => i18nUI.provider(lang).translations?.[`${key}(page actions)`] ?? key}
          markdownUrl={markdown}
          githubUrl={`${GITHUB}/blob/main/docs/content/docs/${page.path}`}
          pageUrl={`${SITE}${page.url}/`}
        />
      </div>
      <DocsBody>
        <MDX
          components={{
            ...defaultMdxComponents,
            EvPlayground,
            Preview,
            a: DocLink,
          }}
        />
      </DocsBody>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <EditOnGitHub href={`${GITHUB}/edit/main/docs/content/docs/${page.path}`} />
        {page.lastModified && <PageLastUpdate date={new Date(page.lastModified)} />}
      </div>
    </DocsPage>
  );
}
