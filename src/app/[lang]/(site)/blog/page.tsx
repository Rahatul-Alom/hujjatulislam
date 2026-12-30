import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLang } from '../../../../lib/i18n';
import { BlogList, blogMetadata } from './_list';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? blogMetadata(lang, 1) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <BlogList lang={lang} page={1} />;
}
