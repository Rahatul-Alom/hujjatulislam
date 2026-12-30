import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { api } from '../../../../../lib/api';
import type { Language } from '../../../../../lib/translations';
import { translations } from '../../../../../lib/translations';
import { localePath } from '../../../../../lib/i18n';
import { buildMetadata, breadcrumbJsonLd, siteDescription, absUrl } from '../../../../../lib/seo';
import { BlogPage } from '../../../../../views/BlogPage';
import { JsonLd } from '../../../../../components/seo/JsonLd';

const PAGE_SIZE = 12;
const safe = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

export async function categoryMetadata(lang: Language, rawSlug: string, page: number): Promise<Metadata> {
  const slug = safe(rawSlug);
  const cat = await api.getCategoryBySlug(slug, lang);
  if (!cat) return { title: '404', robots: { index: false, follow: false } };
  const tr = cat.translations?.[lang] || cat.translations?.['en'];
  const name = tr?.name || cat.slug;
  return buildMetadata({
    lang,
    path: page > 1 ? `/category/${cat.slug}/page/${page}` : `/category/${cat.slug}`,
    title: page > 1 ? `${name} — ${page}` : name,
    description: tr?.description || siteDescription(lang),
    image: cat.image_url,
  });
}

export async function CategoryList({ lang, rawSlug, page }: { lang: Language; rawSlug: string; page: number }) {
  const slug = safe(rawSlug);
  const [category, categories] = await Promise.all([api.getCategoryBySlug(slug, lang), api.getCategories(lang)]);
  if (!category) notFound();
  const { posts, total } = await api.getPostsPage({ lang, categorySlug: category.slug, page, pageSize: PAGE_SIZE });
  if (page > 1 && posts.length === 0) notFound();

  const t = translations[lang];
  const tr = category.translations?.[lang] || category.translations?.['en'];
  const name = tr?.name || category.slug;
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t.nav.home, path: localePath(lang, '/') },
            { name: t.nav.articles, path: localePath(lang, '/blog') },
            { name, path: localePath(lang, `/category/${category.slug}`) },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name,
            description: tr?.description || undefined,
            url: absUrl(localePath(lang, `/category/${category.slug}${page > 1 ? `/page/${page}` : ''}`)),
            inLanguage: lang,
          },
        ]}
      />
      <BlogPage posts={posts} categories={categories} total={total} page={page} pageSize={PAGE_SIZE} basePath={`/category/${category.slug}`} activeCategory={category} />
    </>
  );
}
