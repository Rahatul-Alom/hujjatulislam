'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header, type NavCategory } from './Header';
import { Footer } from './Footer';
import { MobileTabBar } from './MobileTabBar';
import { LiveChat } from '../chat/LiveChat';
import { AutoTranslate } from './AutoTranslate';
import { SearchModal } from '../search/SearchModal';
import { useLanguage, useAppNavigate } from '../../context/LanguageContext';
import { localePath } from '../../lib/i18n';
import { postUrlPath } from '../../lib/slug';
import { trackPageView } from '../../lib/analytics';
import { usePathname } from 'next/navigation';

/** Old hash links ("/#/post/123", "/#/blog") from the previous version of the site -> new real URLs. */
function useLegacyHashRedirect() {
  const router = useRouter();
  const { language } = useLanguage();
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith('#/')) return;
    const path = hash.slice(1); // "/post/123/slug"
    const map: Record<string, string> = { '/': '/', '/blog': '/blog', '/categories': '/categories', '/about': '/about', '/contact': '/contact', '/privacy': '/privacy', '/terms': '/terms', '/login': '/login', '/register': '/register', '/profile': '/profile', '/admin': '/admin' };
    if (path.startsWith('/post/') || map[path]) {
      router.replace(localePath(language, path));
    }
  }, [language, router]);
}

/** Reveal [data-reveal] elements as they scroll into view (also those added later by client navigation). */
function useScrollReveal(pathname: string) {
  useEffect(() => {
    const root = document.documentElement;
    if (!('IntersectionObserver' in window)) return;
    root.classList.add('js-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    const scan = () =>
      document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
}

export const SiteShell: React.FC<{ children: React.ReactNode; categories?: NavCategory[] }> = ({ children, categories = [] }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const nav = useAppNavigate();
  const pathname = usePathname();
  const { language, direction } = useLanguage();
  useLegacyHashRedirect();
  useScrollReveal(pathname || '/');

  // the home page search box (and anything else) can open the search dialog with a query
  useEffect(() => {
    const open = (e: Event) => {
      setSearchQuery(String((e as CustomEvent).detail?.query || ''));
      setSearchOpen(true);
    };
    window.addEventListener('albayan:open-search', open);
    return () => window.removeEventListener('albayan:open-search', open);
  }, []);

  // Site-wide page-view / unique-browser tracking (one call per route change)
  useEffect(() => {
    trackPageView(pathname || '/', language);
  }, [pathname, language]);

  return (
    <div className="min-h-screen flex flex-col bg-white pb-24 lg:pb-0" dir={direction}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:text-emerald-900 focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Header onOpenSearch={() => setSearchOpen(true)} categories={categories} />
      <main id="main-content" key={pathname} className="flex-1 page-enter">
        {children}
      </main>
      <SearchModal
        isOpen={searchOpen}
        initialQuery={searchQuery}
        onClose={() => {
          setSearchOpen(false);
          setSearchQuery('');
        }}
        onSelectPost={(ref: string) => nav(`/post/${postUrlPath(ref)}`)}
      />
      <Footer />
      <MobileTabBar onOpenSearch={() => setSearchOpen(true)} />
      <LiveChat />
      <AutoTranslate />
    </div>
  );
};
