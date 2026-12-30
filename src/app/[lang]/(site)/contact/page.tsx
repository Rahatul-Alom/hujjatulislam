import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLang, localePath } from '../../../../lib/i18n';
import { translations } from '../../../../lib/translations';
import { buildMetadata, breadcrumbJsonLd, siteDescription } from '../../../../lib/seo';
import { JsonLd } from '../../../../components/seo/JsonLd';
import { ContactPage } from '../../../../views/ContactPage';

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = translations[lang];
  return buildMetadata({ lang, path: '/contact', title: t.nav.contact, description: siteDescription(lang) });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = translations[lang];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: t.nav.home, path: localePath(lang, '/') }, { name: t.nav.contact, path: localePath(lang, '/contact') }])} />
      <ContactPage />
    </>
  );
}
