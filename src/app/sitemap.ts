import type { MetadataRoute } from 'next';
import { api } from '../lib/api';
import { LANGS, localePath } from '../lib/i18n';
import { absUrl } from '../lib/seo';
import { postRef, postUrlPath } from '../lib/slug';

export const revalidate = 3600; // rebuilt at most hourly

/** Every public URL in every language, with hreflang alternates and real last-modified dates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const staticPaths: { path: string; priority: number; freq: 'daily' | 'weekly' | 'monthly' | 'yearly' }[] = [
    { path: '/', priority: 1, freq: 'daily' },
    { path: '/blog', priority: 0.9, freq: 'daily' },
    { path: '/categories', priority: 0.7, freq: 'weekly' },
    { path: '/qa', priority: 0.8, freq: 'daily' },
    { path: '/tools', priority: 0.8, freq: 'monthly' },
    { path: '/prayer-times', priority: 0.8, freq: 'daily' },
    { path: '/duas', priority: 0.7, freq: 'monthly' },
    { path: '/hadis', priority: 0.7, freq: 'monthly' },
    { path: '/asma-ul-husna', priority: 0.6, freq: 'yearly' },
    { path: '/tasbih', priority: 0.6, freq: 'yearly' },
    { path: '/zakat', priority: 0.6, freq: 'yearly' },
    { path: '/hijri-calendar', priority: 0.6, freq: 'monthly' },
    { path: '/about', priority: 0.4, freq: 'yearly' },
    { path: '/contact', priority: 0.3, freq: 'yearly' },
    { path: '/privacy', priority: 0.2, freq: 'yearly' },
    { path: '/terms', priority: 0.2, freq: 'yearly' },
  ];
  const alt = (path: string, langs = LANGS) => ({
    languages: Object.fromEntries(langs.map((l) => [l, absUrl(localePath(l, path))])),
  });

  for (const s of staticPaths) {
    for (const lang of LANGS) {
      entries.push({ url: absUrl(localePath(lang, s.path)), changeFrequency: s.freq, priority: s.priority, alternates: alt(s.path) });
    }
  }

  const [categories, posts] = await Promise.all([api.getCategories('en'), api.getSitemapPosts()]);
  for (const c of categories) {
    for (const lang of LANGS) {
      entries.push({ url: absUrl(localePath(lang, `/category/${c.slug}`)), changeFrequency: 'weekly', priority: 0.6, alternates: alt(`/category/${c.slug}`) });
    }
  }

  for (const p of posts) {
    if (p.noindex || p.langs.length === 0) continue;
    const path = `/post/${postUrlPath(postRef({ public_id: p.public_id, slug: p.slug }))}`;
    for (const lang of p.langs) {
      entries.push({
        url: absUrl(localePath(lang, path)),
        lastModified: new Date(p.updated_at || p.published_at || Date.now()),
        changeFrequency: 'monthly',
        priority: 0.8,
        alternates: alt(path, p.langs),
      });
    }
  }
  return entries;
}
