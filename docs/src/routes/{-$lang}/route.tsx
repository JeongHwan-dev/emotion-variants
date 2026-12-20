import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';
import { i18n } from '@/lib/i18n';

export const Route = createFileRoute('/{-$lang}')({
  beforeLoad: ({ params }) => {
    const known = i18n.languages.some((lang) => lang !== 'en' && lang === params.lang);

    if (params.lang !== undefined && !known) {
      throw notFound();
    }
  },
  component: Outlet,
});
