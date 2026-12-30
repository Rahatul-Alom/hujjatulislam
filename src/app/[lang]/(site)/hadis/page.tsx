import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLang, localePath } from '../../../../lib/i18n';
import { translations } from '../../../../lib/translations';
import { buildMetadata, breadcrumbJsonLd } from '../../../../lib/seo';
import { JsonLd } from '../../../../components/seo/JsonLd';
import { TOOLS, HADITH_TITLE } from '../../../../lib/islamic/tools';
import { HadithPage } from '../../../../views/islamic/HadithPage';
import { api } from '../../../../lib/api';

export const revalidate = 300; // the library is edited from the admin panel

const TOOL = (key: string) => TOOLS.find((x) => x.key === key)!.desc;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return buildMetadata({ lang, path: '/hadis', title: HADITH_TITLE[lang], description: (TOOL('hadith'))[lang] });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = translations[lang];
  const [hadis, today] = await Promise.all([api.getHadiths(), api.getHadisToday()]);
  const crumbs = [
    { name: t.nav.home, path: localePath(lang, '/') },
    { name: t.nav.tools, path: localePath(lang, '/tools') },
    { name: HADITH_TITLE[lang], path: localePath(lang, '/hadis') },
  ];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <HadithPage initial={hadis.items} today={today} />
    </>
  );
}
