import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { api } from '../../../../../lib/api';
import { LANGS, isLang } from '../../../../../lib/i18n';
import { CategoryList, categoryMetadata } from './_list';

export async function generateStaticParams() {
  const cats = await api.getCategories('en');
  return LANGS.flatMap((lang) => cats.map((c) => ({ lang, slug: c.slug })));
}

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  return isLang(lang) ? categoryMetadata(lang, slug, 1) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  return <CategoryList lang={lang} rawSlug={slug} page={1} />;
}
