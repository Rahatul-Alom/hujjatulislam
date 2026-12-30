'use client';

import React, { createContext, useContext } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Language, translations, TranslationStrings } from '../lib/translations';
import { localePath, rememberLang, switchLangPath } from '../lib/i18n';

interface LanguageContextType {
  language: Language;
  direction: 'ltr' | 'rtl';
  setLanguage: (lang: Language) => void;
  t: TranslationStrings;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * The language now comes from the URL (/bn/..., /ar/..., /en/...) so every language version
 * has its own crawlable address. <html lang dir> and the body font are set on the server.
 */
export const LanguageProvider: React.FC<{ lang: Language; children: React.ReactNode }> = ({ lang, children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const direction: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';

  const setLanguage = (next: Language) => {
    if (next === lang) return;
    rememberLang(next);
    router.push(switchLangPath(pathname || '/', next));
  };

  return (
    <LanguageContext.Provider value={{ language: lang, direction, setLanguage, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
};

/** const lp = useLocalePath();  <Link href={lp('/blog')}> */
export const useLocalePath = () => {
  const { language } = useLanguage();
  return (path: string) => localePath(language, path);
};

/** nav('/blog') -> router.push('/<lang>/blog') — for client-only pages (login, admin ...). */
export const useAppNavigate = () => {
  const { language } = useLanguage();
  const router = useRouter();
  return (path: string) => router.push(localePath(language, path));
};
