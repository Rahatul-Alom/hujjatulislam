import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { api } from '../../../../../../lib/api';
import { LANGS, isLang, localePath } from '../../../../../../lib/i18n';
import type { Language } from '../../../../../../lib/translations';
import { translations } from '../../../../../../lib/translations';
import { postRef, postUrlPath } from '../../../../../../lib/slug';
import { articleJsonLd, breadcrumbJsonLd, buildMetadata } from '../../../../../../lib/seo';
import { PostDetailPage } from '../../../../../../views/PostDetailPage';
import { JsonLd } from '../../../../../../components/seo/JsonLd';

// Pre-build the newest posts; every other post is generated on first visit, then cached (ISR).
export async function generateStaticParams() {
  const posts = (await api.getSitemapPosts()).slice(0, 100);
  return posts.flatMap((p) => {
    const ref = postRef({ public_id: p.public_id, slug: p.slug }).split('/');
    return p.langs.map((lang) => ({ lang, ref: ref[0], slug: ref.slice(1) }));
  });
}

export const revalidate = 300; // ISR: every post is static HTML, refreshed in the background

const safe = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

// One database read per request, shared by generateMetadata() and the page.
const loadPost = cache(async (key: string, lang: Language) => api.getPostBySlug(key, lang));

type Params = { lang: string; ref: string; slug?: string[] };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { lang, ref } = await params;
  if (!isLang(lang)) return {};
  const post = await loadPost(safe(ref), lang);
  if (!post) return { title: '404', robots: { index: false, follow: false } };

  const available = LANGS.filter((l) => post.translations?.[l]);
  const tr = post.translations?.[lang] || post.translations?.[available[0]];
  if (!tr) return { title: '404', robots: { index: false, follow: false } };
  const pageLang = post.translations?.[lang] ? lang : available[0];

  return buildMetadata({
    lang: pageLang,
    path: `/post/${postUrlPath(postRef(post))}`,
    title: tr.meta_title || tr.title,
    description: tr.meta_description || tr.excerpt,
    image: post.og_image || post.featured_image,
    keywords: tr.meta_keywords,
    type: 'article',
    availableLangs: available,
    publishedTime: post.published_at,
    modifiedTime: post.updated_at,
    authors: post.author?.full_name ? [post.author.full_name] : undefined,
    section: post.category?.name,
    noindex: post.noindex,
  });
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { lang, ref, slug } = await params;
  if (!isLang(lang)) notFound();

  const key = safe(ref);
  const post = await loadPost(key, lang);
  if (!post) notFound();

  const available = LANGS.filter((l) => post.translations?.[l]);
  if (available.length === 0) notFound();

  // One canonical URL per post+language: legacy slug links, wrong or missing slug suffix -> 308
  const canonicalRef = postRef(post);
  const currentRef = [key, ...(slug || []).map(safe)].join('/');
  if (currentRef !== canonicalRef) {
    permanentRedirect(localePath(lang, `/post/${postUrlPath(canonicalRef)}`));
  }

  // The post may not exist in the reader's language: the interface stays in `lang`, the article is shown in
  // the language it was written in, and the reader can translate it instantly (canonical points to the original).
  const contentLang: Language = post.translations?.[lang] ? lang : available[0];
  const tr = post.translations![contentLang];
  const t = translations[lang];
  const related = (
    await api.getPostsPage({ lang, categorySlug: post.category?.slug, pageSize: 4 })
  ).posts.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          articleJsonLd(contentLang, post, tr),
          breadcrumbJsonLd([
            { name: t.nav.home, path: localePath(lang, '/') },
            { name: t.nav.articles, path: localePath(lang, '/blog') },
            ...(post.category ? [{ name: post.category.name || post.category.slug, path: localePath(lang, `/category/${post.category.slug}`) }] : []),
            { name: tr.title, path: localePath(lang, `/post/${postUrlPath(canonicalRef)}`) },
          ]),
        ]}
      />
      <PostDetailPage key={post.id} post={post} related={related} availableLangs={available} contentLang={contentLang} />
    </>
  );
}
