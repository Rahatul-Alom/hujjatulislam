import type { Language } from './translations';

export const LANGS: Language[] = ['bn', 'ar', 'en'];
export const DEFAULT_LANG: Language = 'bn';

export function isLang(value: unknown): value is Language {
  return value === 'bn' || value === 'ar' || value === 'en';
}

/** "/bn/blog" -> "/blog" ; "/bn" -> "/" */
export function stripLang(pathname: string): string {
  const m = pathname.match(/^\/(bn|ar|en)(\/.*)?$/);
  if (!m) return pathname || '/';
  return m[2] && m[2] !== '/' ? m[2] : '/';
}

/** localePath('bn','/blog') -> "/bn/blog" ; localePath('en','/') -> "/en" */
export function localePath(lang: Language, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `/${lang}${clean === '/' ? '' : clean}`;
}

/** Same page in another language: "/bn/blog" + 'en' -> "/en/blog" */
export function switchLangPath(pathname: string, lang: Language): string {
  return localePath(lang, stripLang(pathname));
}

/** Remember the visitor's choice (read by middleware on "/" only). */
export function rememberLang(lang: Language): void {
  try {
    document.cookie = `albayan_lang=${lang}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    /* ignore */
  }
}

export const LOCALES: Record<Language, string> = { bn: 'bn_BD', ar: 'ar_AR', en: 'en_US' };
