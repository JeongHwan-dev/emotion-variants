import type { Metadata } from 'next';
import { LocalizedNotFound } from '@/components/not-found';
import { Html, NotFoundPage, rootMetadata, SiteProvider } from '@/components/site';
import type { Lang } from '@/lib/i18n';

export { viewport } from '@/components/site';

export const metadata: Metadata = {
  ...rootMetadata('en'),
  title: 'Page not found',
};

// URLs from before the move to Fumadocs are still linked from READMEs published to npm, so the
// 404 page sends them to their new pages.
const MOVED = {
  '/docs': 'introduction',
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

const redirect = `
var MOVED = ${JSON.stringify(MOVED)};
var path = location.pathname.replace(/(\\/|\\.html)$/, '');
var ko = path === '/ko' || path.indexOf('/ko/') === 0 ? '/ko' : '';
var slug = MOVED[path.slice(ko.length)];
if (slug) location.replace(ko + '/docs/' + slug + '/' + location.hash);
`;

export default function GlobalNotFound() {
  return (
    <Html lang="en">
      <script
        dangerouslySetInnerHTML={{
          __html: redirect,
        }}
      />
      <LocalizedNotFound
        pages={{
          en: page('en'),
          ko: page('ko'),
          ja: page('ja'),
          zh: page('zh'),
        }}
      />
    </Html>
  );
}

function page(lang: Lang) {
  return (
    <SiteProvider lang={lang}>
      <NotFoundPage lang={lang} />
    </SiteProvider>
  );
}
