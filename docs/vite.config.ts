import { globSync } from 'node:fs';
import { join } from 'node:path';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { defineConfig } from 'vite-plus';

const docs = globSync('*/*.mdx', {
  cwd: join(import.meta.dirname, 'content/docs'),
}).map((file) => {
  const [lang, name] = file.replace(/\.mdx$/, '').split('/');

  return `${lang === 'en' ? '' : `/${lang}`}/docs/${name}`;
});

const pages = [
  '/',
  '/ko/',
  '/ja/',
  '/zh/',
  '/es/',
  ...docs.map((path) => `${path}/`),
  ...docs.map((path) => `/md${path}.md`),
  '/api/search',
  '/llms.txt',
  '/llms-full.txt',
  '/sitemap.xml',
];

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    fumadocsMdx(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
      },
      spa: {
        enabled: true,
        maskPath: '/404',
        prerender: {
          outputPath: '/404',
        },
      },
      pages: pages.map((path) => ({
        path,
      })),
    }),
    react(),
  ],
});
