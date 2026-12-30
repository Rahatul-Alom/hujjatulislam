import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { api } from '../../../../lib/api';
import { isLang, localePath } from '../../../../lib/i18n';
import { translations } from '../../../../lib/translations';
import { buildMetadata, breadcrumbJsonLd, siteDescription } from '../../../../lib/seo';
import { CategoriesPage } from '../../../../views/CategoriesPage';
import { JsonLd } from '../../../../components/seo/JsonLd';

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return buildMetadata({ lang, path: '/categories', title: translations[lang].nav.categories, description: siteDescription(lang) });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const categories = await api.getCategories(lang);
  const t = translations[lang];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: t.nav.home, path: localePath(lang, '/') }, { name: t.nav.categories, path: localePath(lang, '/categories') }])} />
      <CategoriesPage categories={categories} />
    </>
  );
}
