import { defineI18n } from 'fumadocs-core/i18n';

export type Lang = 'en' | 'ko' | 'ja' | 'zh' | 'es';

export const i18n = defineI18n({
  languages: ['en', 'ko', 'ja', 'zh', 'es'],
  defaultLanguage: 'en',
  hideLocale: 'default-locale',
  parser: 'dir',
});
