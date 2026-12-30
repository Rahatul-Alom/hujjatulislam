import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLang, localePath } from '../../../../lib/i18n';
import { translations } from '../../../../lib/translations';
import { buildMetadata, breadcrumbJsonLd } from '../../../../lib/seo';
import { JsonLd } from '../../../../components/seo/JsonLd';
import { ToolsHubPage } from '../../../../views/islamic/ToolsHubPage';

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = translations[lang];
  return buildMetadata({ lang, path: '/tools', title: t.nav.tools, description: ({ bn: 'নামাজের সময়, দোয়া, তাসবিহ, যাকাত ক্যালকুলেটর, হিজরি ক্যালেন্ডার ও আরও ইসলামিক টুলস।', ar: 'مواقيت الصلاة والأذكار والمسبحة وحاسبة الزكاة والتقويم الهجري وأدوات إسلامية أخرى.', en: 'Prayer times, duas, tasbih, zakat calculator, Hijri calendar and more Islamic tools.' })[lang] });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = translations[lang];
  const crumbs = [
    { name: t.nav.home, path: localePath(lang, '/') },
    { name: t.nav.tools, path: localePath(lang, '/tools') },
  ];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <ToolsHubPage />
    </>
  );
}
