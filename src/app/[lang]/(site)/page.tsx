import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { api } from '../../../lib/api';
import { isLang } from '../../../lib/i18n';
import { buildMetadata, organizationJsonLd, websiteJsonLd } from '../../../lib/seo';
import { HomePage } from '../../../views/HomePage';
import { JsonLd } from '../../../components/seo/JsonLd';
import { PINNED_CATEGORY_IDS, PINNED_CATEGORY_POSTS } from '../../../lib/homeConfig';
import type { Post } from '../../../types/database';

const hasText = (p: Post) => Object.keys(p.translations || {}).length > 0;

export const revalidate = 300; // static HTML, refreshed in the background every 5 minutes

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return buildMetadata({ lang, path: '/' });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  const [featuredList, latest, categories, hadis, hadisToday, pinnedPosts] = await Promise.all([
    api.getPosts({ lang, featuredOnly: true, limit: 5 }),
    api.getPostsPage({ lang, page: 1, pageSize: 6 }),
    api.getCategories(lang),
    api.getHadiths(),
    api.getHadisToday(),
    Promise.all(PINNED_CATEGORY_IDS.map((id) => api.getPosts({ lang, categoryId: id, limit: PINNED_CATEGORY_POSTS + 3 }))),
  ]);
  // prefer a featured post that exists in the reader's language, else any featured post (shown in its original language)
  const featured =
    featuredList.find((p) => p.translations?.[lang]) ||
    featuredList.find((p) => Object.keys(p.translations || {}).length > 0) ||
    null;

  // pinned categories (আক্বীদাহ, ফিক্বহ, আমল …) with their newest posts; an id that no longer exists is skipped
  const categorySections = PINNED_CATEGORY_IDS.flatMap((id, i) => {
    const category = categories.find((c) => String(c.id) === String(id));
    return category ? [{ category, posts: pinnedPosts[i].filter(hasText).slice(0, PINNED_CATEGORY_POSTS) }] : [];
  });

  return (
    <>
      <JsonLd data={[websiteJsonLd(lang), organizationJsonLd(lang)]} />
      <HomePage featured={featured} latest={latest.posts} categories={categories} hadisList={hadis.items} hadisToday={hadisToday}
        categorySections={categorySections}
      />
    </>
  );
}
