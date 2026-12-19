import { readFile } from 'node:fs/promises';
import { highlight } from 'fumadocs-core/highlight';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { highlighter } from '@/lib/highlighter';
import type { Lang } from '@/lib/i18n';
import { BookIcon, GithubIcon } from '../icons';
import { Concepts, CopyButton, HeroDemo } from './client';
import { BeforeAfter } from './compare';
import { CONCEPTS, copy, INSTALL } from './copy';

const GITHUB = 'https://github.com/JeongHwan-dev/emotion-variants';

const primaryButton =
  'inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white hover:opacity-90';
const secondaryButton =
  'inline-flex items-center gap-2 rounded-xl border bg-fd-background px-5 py-2.5 text-sm font-medium hover:bg-fd-accent';

function Chip({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex h-7 items-center rounded-md border bg-fd-card px-1.5 font-mono text-xs ${className}`}
    >
      {children}
    </span>
  );
}

function Mini({ className }: { className: string }) {
  return (
    <span
      className={`inline-flex h-7 items-center rounded-md border px-3 text-xs font-semibold ${className}`}
    >
      Button
    </span>
  );
}

const sign = 'font-mono text-xs text-fd-muted-foreground';
const label = 'text-sm font-medium text-fd-primary';
const muted = 'text-fd-muted-foreground';
const dropped = 'text-fd-muted-foreground line-through';
const filled = 'border-transparent bg-primary text-white';
const outlined = 'border-primary text-primary';
const glow = `${filled} shadow-[0_4px_12px_color-mix(in_srgb,var(--color-primary)_45%,transparent)]`;

function Row({ left, right, mid = '→' }: { left: ReactNode; right: ReactNode; mid?: string }) {
  return (
    <>
      <span className="flex items-center justify-end gap-1">{left}</span>
      <span className={sign}>{mid}</span>
      <span className="flex items-center gap-1">{right}</span>
    </>
  );
}

const FEATURE_ART = [
  <>
    <Row left={<Chip>small</Chip>} right={<span className="text-sm text-emerald-500">✓</span>} />
    <Row
      left={
        <Chip className="underline decoration-red-500 decoration-wavy underline-offset-4">
          huge
        </Chip>
      }
      right={<span className="text-sm text-red-500">✕</span>}
    />
  </>,
  <>
    <Row left={<Chip>large</Chip>} right={<Mini className={filled} />} />
    <Row
      left={
        <>
          <Chip>large</Chip>
          <span className={sign}>+</span>
          <Chip>primary</Chip>
        </>
      }
      right={<Mini className={glow} />}
    />
  </>,
  <>
    <Row
      left={<Chip className={`border-dashed ${muted}`}>{'{ }'}</Chip>}
      right={<Mini className={filled} />}
    />
    <Row left={<Chip>outlined</Chip>} right={<Mini className={outlined} />} />
  </>,
  <>
    <Row
      left={<Chip>ev()</Chip>}
      right={
        <>
          <Chip className={muted}>serialize</Chip>
          <span className={sign}>×1</span>
        </>
      }
    />
    <Row
      left={<Chip>button()</Chip>}
      right={
        <>
          <Chip className={muted}>select</Chip>
          <span className={sign}>×∞</span>
        </>
      }
    />
  </>,
  <>
    <Row left={<Chip>@emotion/react</Chip>} right={<Mini className={filled} />} />
    <Row
      mid="·"
      left={<Chip className={dropped}>bundler config</Chip>}
      right={<Chip className={dropped}>Provider</Chip>}
    />
  </>,
  <>
    <Row left={<Chip>small</Chip>} right={<Chip className={muted}>.css-1x9k2f</Chip>} />
    <Row left={<Chip>large</Chip>} right={<Chip className={muted}>.css-8f3kq1</Chip>} />
  </>,
];

/** Renders `backticked` parts of a copy string as inline code. */
function inlineCode(text: string): ReactNode[] {
  return text.split('`').map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-fd-muted px-1 py-0.5 font-mono text-[0.9em]">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

/** The Before and After snippets are the Introduction page's own, so the two cannot drift apart. */
async function introSnippets(lang: Lang) {
  const mdx = await readFile(`content/docs/${lang}/introduction.mdx`, 'utf8');
  const [before, after] = [...mdx.matchAll(/```tsx\n([\s\S]*?)\n```/g)].map((match) => match[1]);
  if (!after) throw new Error(`${lang}/introduction.mdx needs its Before and After code blocks.`);

  // The last step explains the After code further instead of changing it.
  return [before, after, after];
}

export async function Landing({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const compare = await introSnippets(lang);
  const docs = (slug: string) => `${lang === 'en' ? '' : `/${lang}`}/docs/${slug}`;
  const install = await highlight(INSTALL, {
    lang: 'bash',
    structure: 'inline',
    highlighter,
  });

  return (
    <main className="flex flex-1 flex-col">
      <section className="relative overflow-hidden border-b">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_75%_0%,var(--ev-glow),transparent)]"
        />
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div className="min-w-0">
            <p className="font-mono text-sm text-fd-primary">Emotion Variants</p>
            <h1 className="mt-3 text-4xl leading-tight font-semibold tracking-tight text-balance md:text-5xl">
              {t.title.split(/(\S+-\S+)/).map((part, i) =>
                i % 2 ? (
                  <span key={part} className="whitespace-nowrap">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-fd-muted-foreground">{t.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={docs('introduction')} className={primaryButton}>
                <BookIcon className="size-4" />
                {t.getStarted}
              </Link>
              <a href={GITHUB} className={secondaryButton}>
                <GithubIcon className="size-4" />
                {t.github}
              </a>
            </div>
            <div className="mt-8 flex max-w-full items-center gap-3 rounded-xl border bg-fd-card py-2 pr-2 pl-4 font-mono text-[0.8125rem]">
              <span aria-hidden className="select-none text-fd-muted-foreground">
                $
              </span>
              <code className="shiki flex-1 overflow-x-auto whitespace-nowrap">{install}</code>
              <CopyButton text={INSTALL} copy={t.copy} copied={t.copied} />
            </div>
          </div>
          <HeroDemo />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <p className={label}>{t.featuresLabel}</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t.featuresTitle}</h2>
        <p className="mt-2 mb-8 text-fd-muted-foreground">{t.featuresLead}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.map(([title, body], i) => (
            <div key={title} className="overflow-hidden rounded-2xl border bg-fd-card">
              <div
                aria-hidden
                className="grid h-28 grid-cols-[1fr_auto_1fr] content-center items-center gap-2 border-b bg-fd-background px-4"
              >
                {FEATURE_ART[i]}
              </div>
              <div className="p-5">
                <h3 className="font-medium">{title}</h3>
                <p className="mt-2 text-sm text-fd-muted-foreground">{inlineCode(body)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* No `overflow-hidden` here: it would stop the code panel from sticking. */}
      <section className="border-t">
        <div className="mx-auto w-full max-w-6xl px-4 py-16">
          <p className={label}>{t.compareLabel}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t.compareTitle}</h2>
          <p className="mt-2 mb-8 text-fd-muted-foreground">{inlineCode(t.compareLead)}</p>
          <BeforeAfter
            steps={compare.map((code, i) => ({
              title: t.compare[i][0],
              body: inlineCode(t.compare[i][1]),
              code,
            }))}
          />
        </div>
      </section>

      <section className="border-y bg-fd-muted/30">
        <div className="mx-auto w-full max-w-6xl px-4 py-16">
          <p className={label}>{t.conceptsLabel}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t.conceptsTitle}</h2>
          <p className="mt-2 mb-8 text-fd-muted-foreground">{t.conceptsLead}</p>
          <Concepts
            readDocs={t.readDocs}
            items={CONCEPTS.map(({ slug, code }, i) => ({
              name: t.concepts[i][0],
              description: t.concepts[i][1],
              href: docs(slug),
              code,
            }))}
          />
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-20 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">{t.ctaTitle}</h2>
        <p className="mt-3 text-fd-muted-foreground">{inlineCode(t.ctaLead)}</p>
        <Link href={docs('installation')} className={`mt-8 ${primaryButton}`}>
          <BookIcon className="size-4" />
          {t.getStarted}
        </Link>
      </section>

      <footer className="border-t py-8 text-center text-sm text-fd-muted-foreground">
        <p>{t.license}</p>
        <p>Copyright © 2025-present Jeonghwan Park</p>
      </footer>
    </main>
  );
}
