import { NextRequest, NextResponse } from 'next/server';

const LANGS = ['bn', 'ar', 'en'];
const DEFAULT_LANG = 'bn';

function pickLang(req: NextRequest): string {
  const cookie = req.cookies.get('albayan_lang')?.value;
  if (cookie && LANGS.includes(cookie)) return cookie;
  const header = req.headers.get('accept-language') || '';
  for (const part of header.split(',')) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (LANGS.includes(code)) return code;
  }
  return DEFAULT_LANG; // crawlers send no Accept-Language -> Bengali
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
  res.headers.set('Vary', 'Accept-Language, Cookie');
  return res;
}

export const config = {
  // skip Next internals, API routes and anything with a file extension (sitemap.xml, robots.txt, images ...)
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
