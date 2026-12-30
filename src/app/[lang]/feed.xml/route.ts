import { api } from '../../../lib/api';
import { isLang, localePath } from '../../../lib/i18n';
import { absUrl, siteDescription, siteName, truncate } from '../../../lib/seo';
import { postRef, postUrlPath } from '../../../lib/slug';

export function generateStaticParams() {
  return ['bn', 'ar', 'en'].map((lang) => ({ lang }));
}

export const revalidate = 1800;

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** RSS 2.0 feed per language: /bn/feed.xml, /ar/feed.xml, /en/feed.xml */
export async function GET(_req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return new Response('Not found', { status: 404 });

  const { posts } = await api.getPostsPage({ lang, page: 1, pageSize: 30 });
  const items = posts
    .map((p) => {
      const tr = p.translations?.[lang];
      if (!tr) return '';
      const url = absUrl(localePath(lang, `/post/${postUrlPath(postRef(p))}`));
      return `<item>
<title>${esc(tr.title)}</title>
<link>${esc(url)}</link>
<guid isPermaLink="true">${esc(url)}</guid>
<pubDate>${new Date(p.published_at || p.created_at).toUTCString()}</pubDate>
${p.category?.name ? `<category>${esc(p.category.name)}</category>` : ''}
<description>${esc(truncate(tr.excerpt || tr.content, 300))}</description>
</item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(siteName(lang))}</title>
<link>${esc(absUrl(localePath(lang, '/')))}</link>
<description>${esc(siteDescription(lang))}</description>
<language>${lang}</language>
<atom:link href="${esc(absUrl(`/${lang}/feed.xml`))}" rel="self" type="application/rss+xml" />
${items}
</channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' } });
}
