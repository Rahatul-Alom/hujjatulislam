import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLang, localePath } from '../../../../lib/i18n';
import { translations } from '../../../../lib/translations';
import { buildMetadata, breadcrumbJsonLd, siteDescription } from '../../../../lib/seo';
import { JsonLd } from '../../../../components/seo/JsonLd';
import { AboutPage } from '../../../../views/AboutPage';
import { api } from '../../../../lib/api';
import { ABOUT_SETTING_KEY, normalizeAbout } from '../../../../lib/aboutPage';

export const revalidate = 300; // edited from the admin panel

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = translations[lang];
  return buildMetadata({ lang, path: '/about', title: t.nav.about, description: siteDescription(lang) });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = translations[lang];
  const about = normalizeAbout(await api.getSiteSetting(ABOUT_SETTING_KEY));
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: t.nav.home, path: localePath(lang, '/') }, { name: t.nav.about, path: localePath(lang, '/about') }])} />
      <AboutPage initial={about} />
    </>
  );
}
