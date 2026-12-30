import type { MetadataRoute } from 'next';
import { getSiteUrl } from '../lib/seo';

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // private / useless-for-search areas (the pages also send noindex)
        disallow: ['/bn/admin', '/ar/admin', '/en/admin', '/bn/login', '/ar/login', '/en/login', '/bn/register', '/ar/register', '/en/register', '/bn/profile', '/ar/profile', '/en/profile', '/api/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
