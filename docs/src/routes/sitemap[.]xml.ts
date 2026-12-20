import { createFileRoute } from '@tanstack/react-router';
import { i18n } from '@/lib/i18n';
import type { Lang } from '@/lib/i18n';
import { absolute, alternateLanguages, home } from '@/lib/site';
import { source } from '@/lib/source';

type Entry = {
  url: string;
  lastModified?: Date;
  languages: Record<string, string>;
};

function entries(): Entry[] {
  const homes = i18n.languages.map((lang) => ({
    url: home(lang),
    languages: alternateLanguages(home),
  }));

  const docs = i18n.languages.flatMap((lang) =>
    source.getPages(lang).map((page) => ({
      url: page.url,
      lastModified: page.data.lastModified,
      languages: alternateLanguages((l: Lang) => source.getPage(page.slugs, l)?.url),
    })),
  );

  return [...homes, ...docs];
}

function sitemap() {
  const urls = entries().map(({ url, lastModified, languages }) =>
    [
      '<url>',
      `<loc>${absolute(url)}</loc>`,
      ...Object.entries(languages).map(
        ([lang, href]) =>
          `<xhtml:link rel="alternate" hreflang="${lang}" href="${absolute(href)}" />`,
      ),
      ...(lastModified ? [`<lastmod>${lastModified.toISOString()}</lastmod>`] : []),
      '</url>',
    ].join('\n'),
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () =>
        new Response(sitemap(), {
          headers: {
            'Content-Type': 'application/xml',
          },
        }),
    },
  },
});
