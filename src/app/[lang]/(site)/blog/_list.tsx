import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { api } from '../../../../lib/api';
import type { Language } from '../../../../lib/translations';
import { translations } from '../../../../lib/translations';
import { localePath } from '../../../../lib/i18n';
import { buildMetadata, breadcrumbJsonLd, absUrl, siteDescription } from '../../../../lib/seo';
import { BlogPage } from '../../../../views/BlogPage';
import { JsonLd } from '../../../../components/seo/JsonLd';

export const PAGE_SIZE = 12;

export async function blogMetadata(lang: Language, page: number): Promise<Metadata> {
  const t = translations[lang];
  const suffix = page > 1 ? ` — ${page}` : '';
  return buildMetadata({
    lang,
    path: page > 1 ? `/blog/page/${page}` : '/blog',
    title: `${t.nav.articles}${suffix}`,
    description: siteDescription(lang),
  });
}

export async function BlogList({ lang, page }: { lang: Language; page: number }) {
  const [{ posts, total }, categories] = await Promise.all([
    api.getPostsPage({ lang, page, pageSize: PAGE_SIZE }),
    api.getCategories(lang),
  ]);
  if (page > 1 && posts.length === 0) notFound();
  const t = translations[lang];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t.nav.home, path: localePath(lang, '/') },
            { name: t.nav.articles, path: localePath(lang, '/blog') },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: t.nav.articles,
            url: absUrl(localePath(lang, page > 1 ? `/blog/page/${page}` : '/blog')),
            inLanguage: lang,
          },
        ]}
      />
      <BlogPage posts={posts} categories={categories} total={total} page={page} pageSize={PAGE_SIZE} basePath="/blog" />
    </>
  );
}
