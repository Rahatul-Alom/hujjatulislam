import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { isLang, localePath } from '../../../../../../../lib/i18n';
import { CategoryList, categoryMetadata } from '../../_list';

export async function generateStaticParams() {
  return [];
}

export const revalidate = 300;
const parse = (n: string) => (/^\d{1,4}$/.test(n) ? parseInt(n, 10) : NaN);

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string; n: string }> }): Promise<Metadata> {
  const { lang, slug, n } = await params;
  const page = parse(n);
  return isLang(lang) && page >= 2 ? categoryMetadata(lang, slug, page) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string; slug: string; n: string }> }) {
  const { lang, slug, n } = await params;
  if (!isLang(lang)) notFound();
  const page = parse(n);
  if (Number.isNaN(page) || page < 1) notFound();
  if (page === 1) permanentRedirect(localePath(lang, `/category/${slug}`));
  return <CategoryList lang={lang} rawSlug={slug} page={page} />;
}
