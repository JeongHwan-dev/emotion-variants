import Link from 'fumadocs-core/link';
import type { ReactNode } from 'react';
import type { Lang } from '@/lib/i18n';
import { GITHUB } from '@/lib/site';
import { BookIcon, GithubIcon } from '../icons';
import { Concepts, CopyButton, HeroDemo } from './client';
import { primaryButton, secondaryButton } from './buttons';
import { BeforeAfter } from './compare';
import { CONCEPTS, copy, INSTALL } from './copy';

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
      className={`inline-flex h-7 items-center rounded-md border px-2.5 text-xs font-semibold ${className}`}
    >
      Button
    </span>
  );
}

const sign = 'font-mono text-xs text-fd-muted-foreground';
const label = 'text-sm font-medium text-fd-primary';
const count = 'flex items-center text-sm font-medium';
const muted = 'text-fd-muted-foreground';
const filled = 'border-transparent bg-primary text-white';
const glow = 'shadow-[0_4px_12px_color-mix(in_srgb,var(--color-primary)_45%,transparent)]';

function Row({ left, right, mid = '→' }: { left: ReactNode; right: ReactNode; mid?: string }) {
  return (
    <>
      <span className="flex items-center gap-0.5">{left}</span>
      <span className={sign}>{mid}</span>
      <span className="flex items-center gap-0.5">{right}</span>
    </>
  );
}

const FEATURE_ART = [
  <>
    <span className={sign}>size</span>
    <Chip className="gap-1">
      small
      <span className="text-emerald-500">✓</span>
    </Chip>
    <Chip className="gap-1">
      large
      <span className="text-emerald-500">✓</span>
    </Chip>
    <Chip className="gap-1 border-red-500/30 bg-red-500/10">
      <span className="underline decoration-red-500 decoration-wavy underline-offset-4">huge</span>
      <span className="text-red-500">✕</span>
    </Chip>
  </>,
  <Row
    left={
      <>
        <Chip>outlined</Chip>
        <span className={sign}>+</span>
        <Chip>medium</Chip>
        <span className={sign}>+</span>
        <Chip>primary</Chip>
      </>
    }
    right={<Mini className={`border-primary bg-white text-primary ${glow}`} />}
  />,
  <Row
    left={<Chip className={`border-dashed ${muted}`}>{'{ }'}</Chip>}
    right={<Mini className={filled} />}
  />,
  <Row
    left={
      <>
        <Chip>ev()</Chip>
        <span className={count}>×1</span>
      </>
    }
    right={
      <>
        <Chip>button()</Chip>
        <span className={count}>
          ×<span className="text-lg leading-none">∞</span>
        </span>
      </>
    }
  />,
  <Row
    mid="+"
    left={<Chip>@emotion/react</Chip>}
    right={
      <Chip className="border-fd-primary/30 bg-fd-primary/10 text-fd-primary">
        emotion-variants
      </Chip>
    }
  />,
  <Row left={<Chip>small</Chip>} right={<Chip className={muted}>.css-1x9k2f</Chip>} />,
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

export type LandingData = {
  compare: string[];
  install: string;
};

export function Landing({ lang, data: { compare, install } }: { lang: Lang; data: LandingData }) {
  const t = copy[lang];
  const docs = (slug: string) => `${lang === 'en' ? '' : `/${lang}`}/docs/${slug}`;

  return (
    <main className="flex flex-1 flex-col">
      <section className="relative overflow-hidden border-b">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_75%_0%,var(--ev-glow),transparent)]"
        />
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div className="min-w-0">
            <p className={label}>Emotion Variants</p>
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
              <code
                className="shiki flex-1 overflow-x-auto whitespace-nowrap"
                dangerouslySetInnerHTML={{
                  __html: install,
                }}
              />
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
                className="flex h-24 flex-wrap content-center items-center justify-center gap-1.5 border-b bg-fd-background px-2"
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
