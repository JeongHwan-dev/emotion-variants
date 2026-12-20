import { readFile } from 'node:fs/promises';
import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { codeToHtml } from 'shiki';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { copy, INSTALL } from '@/components/landing/copy';
import { Landing } from '@/components/landing/landing';
import type { LandingData } from '@/components/landing/landing';
import { baseOptions, homeHead, JsonLd } from '@/components/site';
import type { Lang } from '@/lib/i18n';
import { GITHUB, home, SITE } from '@/lib/site';
import { version } from '../../../../packages/emotion-variants/package.json';

const getLanding = createServerFn({
  method: 'GET',
})
  .validator((lang: Lang) => lang)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: lang }) => {
    // The Before and After snippets are the Introduction page's own, so the two cannot drift apart.
    const mdx = await readFile(`content/docs/${lang}/introduction.mdx`, 'utf8');
    const [before, after] = [...mdx.matchAll(/```tsx\n([\s\S]*?)\n```/g)].map((match) => match[1]);

    if (!after) {
      throw new Error(`${lang}/introduction.mdx needs its Before and After code blocks.`);
    }

    return {
      // The last step explains the After code further instead of changing it.
      compare: [before, after, after],
      install: await codeToHtml(INSTALL, {
        lang: 'bash',
        structure: 'inline',
        themes: {
          light: 'github-light',
          dark: 'github-dark',
        },
        defaultColor: false,
      }),
    };
  });

export const Route = createFileRoute('/{-$lang}/')({
  loader: ({ params }) =>
    getLanding({
      data: (params.lang ?? 'en') as Lang,
    }),
  head: ({ params }) => homeHead((params.lang ?? 'en') as Lang),
  component: Home,
});

function Home() {
  const { lang = 'en' } = Route.useParams();

  return <HomePage lang={lang as Lang} data={Route.useLoaderData()} />;
}

function HomePage({ lang, data }: { lang: Lang; data: LandingData }) {
  return (
    <HomeLayout {...baseOptions(lang)}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: 'emotion-variants',
          description: copy[lang].description,
          url: `${SITE}${home(lang)}`,
          codeRepository: GITHUB,
          programmingLanguage: 'TypeScript',
          runtimePlatform: 'React',
          license: 'https://opensource.org/licenses/MIT',
          version,
          inLanguage: lang,
        }}
      />
      <Landing lang={lang} data={data} />
    </HomeLayout>
  );
}
