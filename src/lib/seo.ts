import type { Metadata } from 'next';
import type { Language } from './translations';
import { translations } from './translations';
import { DEFAULT_LANG, LANGS, LOCALES, localePath } from './i18n';
import type { Post, PostTranslation } from '../types/database';
import { postRef, postUrlPath } from './slug';

// ---------------------------------------------------------------------------------------------
// SITE-WIDE SEO SETTINGS  (edit here)
// ---------------------------------------------------------------------------------------------

/** Public base URL, no trailing slash. Set NEXT_PUBLIC_SITE_URL in Vercel (e.g. https://your-domain.com). */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = explicit || (vercel ? `https://${vercel}` : 'http://localhost:3000');
  return url.replace(/\/+$/, '');
}

export const absUrl = (path: string): string => `${getSiteUrl()}${path.startsWith('/') ? path : `/${path}`}`;

export const siteName = (lang: Language): string => translations[lang].brandName;
export const siteDescription = (lang: Language): string => translations[lang].footer.description;

/** Optional: your social profiles (used in Organization JSON-LD "sameAs"). */
export const SOCIAL_PROFILES: string[] = [];

/** Default share image (1200x630) used when a page has no image of its own. */
export const DEFAULT_OG_IMAGE = '/og-default.png';

// ---------------------------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------------------------

/** Markdown-ish text -> plain text (for meta descriptions / JSON-LD). */
export function plainText(input: string): string {
  return (input || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`~]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Cut at a word boundary, add an ellipsis. */
export function truncate(text: string, max = 160): string {
  const t = plainText(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–—]+$/, '')}…`;
}

export function wordCount(text: string): number {
  const t = plainText(text);
  return t ? t.split(/\s+/).length : 0;
}

// ---------------------------------------------------------------------------------------------
// Metadata builders
// ---------------------------------------------------------------------------------------------

/** hreflang map for a language-independent path ("/blog"), plus x-default. */
export function languageAlternates(path: string, langs: Language[] = LANGS): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of langs) out[l] = localePath(l, path);
  const def = langs.includes(DEFAULT_LANG) ? DEFAULT_LANG : langs[0];
  out['x-default'] = localePath(def, path);
  return out;
}

interface BuildMetaInput {
  lang: Language;
  /** language-independent path, e.g. "/blog" or "/post/123456789012/my-slug" */
  path: string;
  title?: string;           // omit for the home page (brand + tagline is used)
  description?: string;
  image?: string | null;
  keywords?: string | null;
  type?: 'website' | 'article';
  noindex?: boolean;
  /** languages this page really exists in (hreflang); default: all */
  availableLangs?: Language[];
  publishedTime?: string | null;
  modifiedTime?: string | null;
  authors?: string[];
  section?: string;
}

export function buildMetadata(i: BuildMetaInput): Metadata {
  const brand = siteName(i.lang);
  const description = truncate(i.description || siteDescription(i.lang), 300);
  const canonical = localePath(i.lang, i.path);
  const image = i.image && /^https?:\/\//i.test(i.image) ? i.image : DEFAULT_OG_IMAGE;
  const langs = i.availableLangs && i.availableLangs.length ? i.availableLangs : LANGS;

  const meta: Metadata = {
    // if an editor already put the brand in the title, don't let the template append it a second time
    title: i.title
      ? i.title.includes(brand)
        ? { absolute: i.title }
        : i.title
      : { absolute: `${brand} — ${translations[i.lang].home.heroTitle}` },
    description,
    keywords: i.keywords ? i.keywords.split(/[,،]/).map((k) => k.trim()).filter(Boolean) : undefined,
    alternates: {
      canonical,
      languages: languageAlternates(i.path, langs),
      types: { 'application/rss+xml': `/${i.lang}/feed.xml` },
    },
    openGraph: {
      type: i.type || 'website',
      url: canonical,
      siteName: brand,
      title: i.title || `${brand} — ${translations[i.lang].home.heroTitle}`,
      description,
      locale: LOCALES[i.lang],
      alternateLocale: langs.filter((l) => l !== i.lang).map((l) => LOCALES[l]),
      images: [{ url: image, width: 1200, height: 630, alt: i.title || brand }],
      ...(i.type === 'article'
        ? {
            publishedTime: i.publishedTime || undefined,
            modifiedTime: i.modifiedTime || undefined,
            authors: i.authors,
            section: i.section,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: i.title || brand,
      description,
      images: [image],
    },
    robots: i.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  };
  return meta;
}

/** For pages that must never be indexed (login, admin, profile ...). */
export const NOINDEX: Metadata = { robots: { index: false, follow: false } };

// ---------------------------------------------------------------------------------------------
// JSON-LD structured data (schema.org)
// ---------------------------------------------------------------------------------------------

export function organizationJsonLd(lang: Language) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${getSiteUrl()}/#organization`,
    name: siteName(lang),
    url: absUrl(localePath(lang, '/')),
    logo: { '@type': 'ImageObject', url: absUrl('/icon-512.png'), width: 512, height: 512 },
    ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
  };
}

export function websiteJsonLd(lang: Language) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${getSiteUrl()}/#website`,
    url: absUrl(localePath(lang, '/')),
    name: siteName(lang),
    description: siteDescription(lang),
    inLanguage: lang,
    publisher: { '@id': `${getSiteUrl()}/#organization` },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: absUrl(it.path),
    })),
  };
}

export function articleJsonLd(lang: Language, post: Post, tr: PostTranslation) {
  const url = absUrl(localePath(lang, `/post/${postUrlPath(postRef(post))}`));
  const image = [post.og_image, post.featured_image].filter((u): u is string => !!u && /^https?:\/\//i.test(u));
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    headline: truncate(tr.meta_title || tr.title, 110),
    name: tr.title,
    description: truncate(tr.meta_description || tr.excerpt, 300),
    image: image.length ? image : undefined,
    inLanguage: lang,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at || post.published_at || post.created_at,
    wordCount: wordCount(tr.content),
    articleSection: post.category?.name || undefined,
    keywords: tr.meta_keywords || undefined,
    author: {
      '@type': 'Person',
      name: post.author?.full_name || siteName(lang),
    },
    publisher: { '@id': `${getSiteUrl()}/#organization` },
  };
}
