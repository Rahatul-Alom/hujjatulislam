import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLang, localePath } from '../../../../lib/i18n';
import { translations } from '../../../../lib/translations';
import { buildMetadata, breadcrumbJsonLd, siteDescription } from '../../../../lib/seo';
import { JsonLd } from '../../../../components/seo/JsonLd';
import { LegalPage } from '../../../../views/LegalPage';

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = translations[lang];
  return buildMetadata({ lang, path: '/privacy', title: t.footer.privacyPolicy, description: siteDescription(lang) });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = translations[lang];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: t.nav.home, path: localePath(lang, '/') }, { name: t.footer.privacyPolicy, path: localePath(lang, '/privacy') }])} />
      <LegalPage type="privacy" />
    </>
  );
}
