import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLang, localePath } from '../../../../lib/i18n';
import { translations } from '../../../../lib/translations';
import { buildMetadata, breadcrumbJsonLd } from '../../../../lib/seo';
import { JsonLd } from '../../../../components/seo/JsonLd';
import { TOOLS } from '../../../../lib/islamic/tools';
import { HijriCalendarPage } from '../../../../views/islamic/HijriCalendarPage';

export const revalidate = 86400;

const TOOL = (key: string) => TOOLS.find((x) => x.key === key)!.desc;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = translations[lang];
  return buildMetadata({ lang, path: '/hijri-calendar', title: t.nav.hijriCalendar, description: (TOOL('hijriCalendar'))[lang] });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = translations[lang];
  const crumbs = [
    { name: t.nav.home, path: localePath(lang, '/') },
    { name: t.nav.tools, path: localePath(lang, '/tools') },
    { name: t.nav.hijriCalendar, path: localePath(lang, '/hijri-calendar') },
  ];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <HijriCalendarPage />
    </>
  );
}
