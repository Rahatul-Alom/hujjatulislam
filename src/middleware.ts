import { NextRequest, NextResponse } from 'next/server';

const LANGS = ['bn', 'ar', 'en'];
const DEFAULT_LANG = 'bn';

/**
 * Bengali for everyone, unless the visitor picked another language with the language switcher
 * (that choice is remembered in a cookie). The browser's own language is NOT used: most phones and
 * computers in Bangladesh are set to English, which sent Bengali readers to the English site.
 */
function pickLang(req: NextRequest): string {
  const cookie = req.cookies.get('albayan_lang')?.value;
  if (cookie && LANGS.includes(cookie)) return cookie;
  return DEFAULT_LANG;
}

/** "/" and any path without a language prefix -> "/<lang>/..." (temporary redirect). */
export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const hasLang = LANGS.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLang) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = `/${pickLang(req)}${pathname === '/' ? '' : pathname}`;
  url.search = search;
  const res = NextResponse.redirect(url, 307);
  res.headers.set('Vary', 'Cookie');
  return res;
}

export const config = {
  // skip Next internals, API routes and anything with a file extension (sitemap.xml, robots.txt, images ...)
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
