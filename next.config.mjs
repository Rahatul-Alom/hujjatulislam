/** @type {import('next').NextConfig} */
// Next.js dev mode (React Refresh / webpack eval source maps) needs 'unsafe-eval'.
// Without it no client JavaScript runs at all in `next dev` (buttons, admin panel, animations stay dead).
// Production builds never need eval, so it is only added in development.
const isDev = process.env.NODE_ENV !== 'production';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // geolocation=(self): the prayer-times page may ask for the visitor's location (never sent anywhere)
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  {
    // Next.js needs inline bootstrap scripts, hence 'unsafe-inline' for script-src.
    // (A nonce-based CSP would force every page to be rendered dynamically = worse SEO/speed.)
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.maateen.me",
      "font-src 'self' https://fonts.gstatic.com https://fonts.maateen.me",
      "img-src 'self' data: https:",
      `connect-src 'self' https://*.supabase.co wss://*.supabase.co${isDev ? ' ws://localhost:* ws://127.0.0.1:*' : ''}`,
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join('; '),
  },
];

// Existing deployments used VITE_* variable names; keep them working so nothing breaks on migration.
const env = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    '',
};

const nextConfig = {
  env,
  // Lets a second dev server run side by side (e.g. NEXT_DIST_DIR=.next-alt next dev -p 3001); default is .next
  distDir: process.env.NEXT_DIST_DIR || '.next',
  reactStrictMode: true,
  poweredByHeader: false,           // don't advertise the framework
  compress: true,
  trailingSlash: false,
  // Types are checked with `npm run lint` (tsc); Next's own checker is skipped for speed/compat.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    // the hadis page moved from /hadith to /hadis — keep old links working
    return [{ source: '/:lang(bn|ar|en)/hadith', destination: '/:lang/hadis', permanent: true }];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        // long-lived caching for static assets
        source: '/:all*(svg|png|jpg|jpeg|webp|avif|ico|woff2)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
