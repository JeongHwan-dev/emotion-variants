import { defineI18nUI } from 'fumadocs-ui/i18n';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { DocsLayout } from 'fumadocs-ui/layouts/spacious';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  EditOnGitHub,
  MarkdownCopyButton,
  PageLastUpdate,
} from 'fumadocs-ui/layouts/spacious/page';
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import defaultMdxComponents, { createRelativeLink } from 'fumadocs-ui/mdx';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import { Geist, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { i18n } from '@/lib/i18n';
import type { Lang } from '@/lib/i18n';
import { markdownUrl } from '@/lib/markdown';
import { alternateLanguages, GITHUB, home, SITE } from '@/lib/site';
import { source } from '@/lib/source';
import { version } from '../../../package.json';
import { BookIcon, GithubIcon, NpmIcon } from './icons';
import { copy } from './landing/copy';
import { Landing, primaryButton, secondaryButton } from './landing/landing';
import { OpenMenu } from './open-menu';
import { Preview } from './preview';
import { EvPlayground } from './sandpack';
import { StaticSearchDialog } from './search';
import '@/app/global.css';

/**
 * Everything the route trees (`app/(en)`, `app/ko`, `app/ja`, `app/zh`) share. Static export has no
 * middleware to pick a locale, so each tree is a set of thin wrappers passing its `lang` here.
 */

const i18nUI = defineI18nUI(i18n, {
  en: {
    displayName: 'English',
  },
  ko: {
    displayName: '한국어',
    'Choose a language(language switcher)': '언어 변경',
    'Edit on GitHub(edit page)': copy.ko.editOnGitHub,
    'Last updated on(page footer)': '마지막 업데이트',
    'Next Page(pagination)': '다음 페이지',
    'Previous Page(pagination)': '이전 페이지',
    'No Headings(table of contents)': '제목이 없어요',
    'No results found(search dialog)': '검색 결과가 없어요',
    'On this page(table of contents)': '이 페이지에서',
    'Open Search(search trigger)(aria-label)': '검색',
    'Search(search dialog)': '검색',
    'Search(search trigger)': '검색',
    'Close Search(search dialog)(aria-label)': '닫기',
    'Toggle Menu(home layout header)(aria-label)': '메뉴',
    'Toggle Theme(theme switcher)(aria-label)': '테마',
    'Copy Text(code block)(aria-label)': copy.ko.copy,
    'Copied Text(code block)(aria-label)': copy.ko.copied,
    'Language(language switcher)': '언어',
    'Options(aria-label)': '옵션',
    'Theme(site menu)': '테마',
    'Light(theme switcher)(aria-label)': '라이트',
    'Dark(theme switcher)(aria-label)': '다크',
    'System(theme switcher)(aria-label)': '시스템',
    'Collapse Sidebar(sidebar)(aria-label)': '사이드바 접기',
    'Open Sidebar(sidebar)(aria-label)': '사이드바 열기',
    'Open Sidebar(aria-label)': '사이드바 열기',
    'Close Sidebar(sidebar)(aria-label)': '사이드바 닫기',
    'Close Sidebar(aria-label)': '사이드바 닫기',
    'Copy Anchor Link(heading anchor)(aria-label)': '링크 복사',
    'Copied Anchor Link(heading anchor)(aria-label)': '링크를 복사했어요',
    'Skip to Content(skip link)': '본문으로 건너뛰기',
    'Search failed(search dialog)': '검색하지 못했어요',
    'Search failed, showing results for {query}(search dialog)':
      '검색하지 못했어요. {query}의 결과를 보여드려요',
    'Copy Markdown(page actions)': 'Markdown 복사',
    'Copied Markdown(page actions)': '복사했어요',
    'View as Markdown(page actions)': 'Markdown으로 보기',
    'Open(page actions)': '열기',
    'Open in GitHub(page actions)': 'GitHub에서 열기',
    'Open in ChatGPT(page actions)': 'ChatGPT에서 열기',
    'Open in Claude(page actions)': 'Claude에서 열기',
    'Open in Cursor(page actions)': 'Cursor에서 열기',
    'Open in Scira AI(page actions)': 'Scira AI에서 열기',
    'Read {url}, I want to ask questions about it.(page actions)':
      '{url} 문서를 읽어 주세요. 이 문서에 대해 질문하려고 해요.',
  },
  ja: {
    displayName: '日本語',
    'Choose a language(language switcher)': '言語を選択',
    'Edit on GitHub(edit page)': copy.ja.editOnGitHub,
    'Last updated on(page footer)': '最終更新',
    'Next Page(pagination)': '次のページ',
    'Previous Page(pagination)': '前のページ',
    'No Headings(table of contents)': '見出しがありません',
    'No results found(search dialog)': '結果が見つかりません',
    'On this page(table of contents)': 'このページの内容',
    'Open Search(search trigger)(aria-label)': '検索',
    'Search(search dialog)': '検索',
    'Search(search trigger)': '検索',
    'Close Search(search dialog)(aria-label)': '閉じる',
    'Toggle Menu(home layout header)(aria-label)': 'メニュー',
    'Toggle Theme(theme switcher)(aria-label)': 'テーマ',
    'Copy Text(code block)(aria-label)': copy.ja.copy,
    'Copied Text(code block)(aria-label)': copy.ja.copied,
    'Language(language switcher)': '言語',
    'Options(aria-label)': 'オプション',
    'Theme(site menu)': 'テーマ',
    'Light(theme switcher)(aria-label)': 'ライト',
    'Dark(theme switcher)(aria-label)': 'ダーク',
    'System(theme switcher)(aria-label)': 'システム',
    'Collapse Sidebar(sidebar)(aria-label)': 'サイドバーを折りたたむ',
    'Open Sidebar(sidebar)(aria-label)': 'サイドバーを開く',
    'Open Sidebar(aria-label)': 'サイドバーを開く',
    'Close Sidebar(sidebar)(aria-label)': 'サイドバーを閉じる',
    'Close Sidebar(aria-label)': 'サイドバーを閉じる',
    'Copy Anchor Link(heading anchor)(aria-label)': 'リンクをコピー',
    'Copied Anchor Link(heading anchor)(aria-label)': 'リンクをコピーしました',
    'Skip to Content(skip link)': '本文へスキップ',
    'Search failed(search dialog)': '検索に失敗しました',
    'Search failed, showing results for {query}(search dialog)':
      '検索に失敗しました。{query} の結果を表示しています',
    'Copy Markdown(page actions)': 'Markdown をコピー',
    'Copied Markdown(page actions)': 'コピーしました',
    'View as Markdown(page actions)': 'Markdown で表示',
    'Open(page actions)': '開く',
    'Open in GitHub(page actions)': 'GitHub で開く',
    'Open in ChatGPT(page actions)': 'ChatGPT で開く',
    'Open in Claude(page actions)': 'Claude で開く',
    'Open in Cursor(page actions)': 'Cursor で開く',
    'Open in Scira AI(page actions)': 'Scira AI で開く',
    'Read {url}, I want to ask questions about it.(page actions)':
      '{url} を読んでください。この内容について質問したいです。',
  },
  zh: {
    displayName: '简体中文',
    'Choose a language(language switcher)': '选择语言',
    'Edit on GitHub(edit page)': copy.zh.editOnGitHub,
    'Last updated on(page footer)': '最后更新于',
    'Next Page(pagination)': '下一页',
    'Previous Page(pagination)': '上一页',
    'No Headings(table of contents)': '没有标题',
    'No results found(search dialog)': '未找到结果',
    'On this page(table of contents)': '本页目录',
    'Open Search(search trigger)(aria-label)': '搜索',
    'Search(search dialog)': '搜索',
    'Search(search trigger)': '搜索',
    'Close Search(search dialog)(aria-label)': '关闭',
    'Toggle Menu(home layout header)(aria-label)': '菜单',
    'Toggle Theme(theme switcher)(aria-label)': '主题',
    'Copy Text(code block)(aria-label)': copy.zh.copy,
    'Copied Text(code block)(aria-label)': copy.zh.copied,
    'Language(language switcher)': '语言',
    'Options(aria-label)': '选项',
    'Theme(site menu)': '主题',
    'Light(theme switcher)(aria-label)': '浅色',
    'Dark(theme switcher)(aria-label)': '深色',
    'System(theme switcher)(aria-label)': '跟随系统',
    'Collapse Sidebar(sidebar)(aria-label)': '收起侧边栏',
    'Open Sidebar(sidebar)(aria-label)': '打开侧边栏',
    'Open Sidebar(aria-label)': '打开侧边栏',
    'Close Sidebar(sidebar)(aria-label)': '关闭侧边栏',
    'Close Sidebar(aria-label)': '关闭侧边栏',
    'Copy Anchor Link(heading anchor)(aria-label)': '复制链接',
    'Copied Anchor Link(heading anchor)(aria-label)': '已复制链接',
    'Skip to Content(skip link)': '跳转到正文',
    'Search failed(search dialog)': '搜索失败',
    'Search failed, showing results for {query}(search dialog)':
      '搜索失败，正在显示 {query} 的结果',
    'Copy Markdown(page actions)': '复制 Markdown',
    'Copied Markdown(page actions)': '已复制',
    'View as Markdown(page actions)': '以 Markdown 查看',
    'Open(page actions)': '打开',
    'Open in GitHub(page actions)': '在 GitHub 中打开',
    'Open in ChatGPT(page actions)': '在 ChatGPT 中打开',
    'Open in Claude(page actions)': '在 Claude 中打开',
    'Open in Cursor(page actions)': '在 Cursor 中打开',
    'Open in Scira AI(page actions)': '在 Scira AI 中打开',
    'Read {url}, I want to ask questions about it.(page actions)': '阅读 {url}，我想就此提问。',
  },
});

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
});

const OG_LOCALE = {
  en: 'en_US',
  ko: 'ko_KR',
  ja: 'ja_JP',
  zh: 'zh_CN',
} satisfies Record<Lang, string>;

export function rootMetadata(lang: Lang): Metadata {
  return {
    metadataBase: new URL(SITE),
    title: {
      default: `Emotion Variants — ${copy[lang].title}`,
      template: '%s | Emotion Variants',
    },
    description: copy[lang].description,
    icons: {
      icon: '/logo.svg',
    },
    openGraph: {
      type: 'website',
      siteName: 'Emotion Variants',
      locale: OG_LOCALE[lang],
      images: '/og.png',
    },
    twitter: {
      card: 'summary_large_image',
    },
  };
}

/** On the page, not the layout, so the 404 page gets no canonical. */
export function homeMetadata(lang: Lang): Metadata {
  return {
    alternates: {
      canonical: home(lang),
      languages: alternateLanguages(home),
    },
    openGraph: {
      ...rootMetadata(lang).openGraph,
      url: home(lang),
    },
  };
}

export const viewport = {
  themeColor: '#d36ac2',
};

const WORD_BREAK: Partial<Record<Lang, string>> = {
  ko: 'break-keep',
  ja: '[word-break:auto-phrase]',
};

export function Html({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html
      lang={lang}
      className={`${geist.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      {/* `keep-all` would leave Japanese and Chinese, written without spaces, no break points. */}
      <body className={`flex min-h-screen flex-col ${WORD_BREAK[lang] ?? ''}`}>{children}</body>
    </html>
  );
}

export function SiteProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <RootProvider
      i18n={i18nUI.provider(lang)}
      search={{
        SearchDialog: StaticSearchDialog,
      }}
    >
      {children}
    </RootProvider>
  );
}

export function RootLayout({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <Html lang={lang}>
      <SiteProvider lang={lang}>{children}</SiteProvider>
    </Html>
  );
}

function baseOptions(lang: Lang): BaseLayoutProps {
  const prefix = lang === 'en' ? '' : `/${lang}`;

  return {
    nav: {
      url: home(lang),
      title: (
        <>
          <img src="/logo.svg" alt="" width={24} height={24} />
          <span className="whitespace-nowrap">Emotion Variants</span>
        </>
      ),
    },
    links: [
      {
        text: copy[lang].docs,
        url: `${prefix}/docs/introduction`,
        active: 'none',
      },
      {
        text: copy[lang].changelog,
        url: `${prefix}/docs/changelog`,
      },
      {
        type: 'icon',
        text: 'GitHub',
        label: 'GitHub',
        icon: <GithubIcon />,
        url: GITHUB,
        external: true,
      },
      {
        type: 'icon',
        text: 'npm',
        label: 'npm',
        icon: <NpmIcon />,
        url: 'https://www.npmjs.com/package/emotion-variants',
        external: true,
      },
    ],
  };
}

export function NotFoundPage({ lang }: { lang: Lang }) {
  const t = copy[lang];

  return (
    <HomeLayout {...baseOptions(lang)}>
      <main className={`relative flex flex-1 overflow-hidden ${WORD_BREAK[lang] ?? ''}`}>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_0%,var(--ev-glow),transparent)]"
        />
        <div className="relative mx-auto flex w-full max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
          <p className="font-mono text-7xl font-semibold tracking-tight text-fd-primary md:text-8xl">
            404
          </p>
          <h1 className="mt-6 text-3xl font-semibold tracking-tight text-balance md:text-4xl">
            {t.notFoundTitle}
          </h1>
          <p className="mt-4 text-lg text-fd-muted-foreground">{t.notFoundLead}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={home(lang)} className={primaryButton}>
              {t.backHome}
            </Link>
            <Link
              href={`${lang === 'en' ? '' : `/${lang}`}/docs/introduction`}
              className={secondaryButton}
            >
              <BookIcon className="size-4" />
              {t.docs}
            </Link>
          </div>
        </div>
      </main>
    </HomeLayout>
  );
}

export function HomePage({ lang }: { lang: Lang }) {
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
      <Landing lang={lang} />
    </HomeLayout>
  );
}

export function DocsShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const options = baseOptions(lang);

  return (
    <DocsLayout
      {...options}
      links={options.links?.filter((link) => link.type === 'icon')}
      tree={source.getPageTree(lang)}
    >
      {children}
    </DocsLayout>
  );
}

export function docsParams(lang: Lang) {
  return source
    .generateParams()
    .filter((params) => params.lang === lang)
    .map(({ slug }) => ({
      slug,
    }));
}

export function docsMetadata(lang: Lang, slug: string[]): Metadata {
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: {
      canonical: page.url,
      languages: alternateLanguages((l) => source.getPage(slug, l)?.url),
    },
    // Replaces the layout's `openGraph` whole, so the shared fields are spread back in.
    openGraph: {
      ...rootMetadata(lang).openGraph,
      type: 'article',
      url: page.url,
      title: page.data.title,
      description: page.data.description,
      modifiedTime: page.data.lastModified?.toISOString(),
    },
  };
}

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replaceAll('<', '\\u003c'),
      }}
    />
  );
}

export function DocsPageView({ lang, slug }: { lang: Lang; slug: string[] }) {
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const MDX = page.data.body;

  return (
    <DocsPage toc={page.data.toc}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: page.data.title,
          description: page.data.description,
          url: `${SITE}${page.url}/`,
          inLanguage: lang,
          dateModified: page.data.lastModified?.toISOString(),
          isPartOf: {
            '@type': 'WebSite',
            name: 'Emotion Variants',
            url: SITE,
          },
        }}
      />
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row items-center gap-2 border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl(page)} />
        <OpenMenu
          label={(key) => i18nUI.provider(lang).translations?.[`${key}(page actions)`] ?? key}
          markdownUrl={markdownUrl(page)}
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
            // Lets pages link to each other by file path (`./slots.mdx`). With `parser: 'dir'`,
            // `page.path` keeps the locale folder but the lookup index drops it.
            a: createRelativeLink(source, {
              ...page,
              path: page.path.replace(`${lang}/`, ''),
            }),
          }}
        />
      </DocsBody>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <EditOnGitHub href={`${GITHUB}/edit/main/docs/content/docs/${page.path}`} />
        {page.data.lastModified && <PageLastUpdate date={page.data.lastModified} />}
      </div>
    </DocsPage>
  );
}
