import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import '../globals.css';
import { LANGS, isLang } from '../../lib/i18n';
import { translations } from '../../lib/translations';
import { LanguageProvider } from '../../context/LanguageContext';
import { AuthProvider } from '../../context/AuthContext';
import { getSiteUrl, siteDescription, siteName } from '../../lib/seo';

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#064e3b',
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const brand = siteName(lang);
  return {
    metadataBase: new URL(getSiteUrl()),
    applicationName: brand,
    title: { default: `${brand} — ${translations[lang].home.heroTitle}`, template: `%s | ${brand}` },
    description: siteDescription(lang),
    formatDetection: { telephone: false, email: false, address: false },
    // Paste the code Google / Bing give you into these env vars (see SEO_GUIDE.md)
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
    },
    manifest: '/manifest.webmanifest',
  };
}

/** SolaimanLipi web font (Bengali + Latin) */
const SOLAIMANLIPI = 'https://fonts.maateen.me/solaiman-lipi/font.css';
const FONTS =
  // Arabic-script text only (everything else uses SolaimanLipi above)
  'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;700&display=swap';

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const bodyFont = 'font-solaimanlipi';

  return (
    <html lang={lang} dir={dir}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.maateen.me" crossOrigin="anonymous" />
        <link href={SOLAIMANLIPI} rel="stylesheet" />
        <link href={FONTS} rel="stylesheet" />
      </head>
      <body className={bodyFont}>
        <LanguageProvider lang={lang}>
          <AuthProvider>{children}</AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
