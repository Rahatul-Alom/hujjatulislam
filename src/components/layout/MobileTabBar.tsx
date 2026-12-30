'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Search, MessageCircleQuestion } from 'lucide-react';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';
import { stripLang } from '../../lib/i18n';

/**
 * App-style navigation bar fixed to the bottom of the screen on phones and tablets (hidden on desktop,
 * where the header holds the full menu). The active tab rises into a round emerald badge.
 */
export const MobileTabBar: React.FC<{ onOpenSearch: () => void }> = ({ onOpenSearch }) => {
  const { t } = useLanguage();
  const lp = useLocalePath();
  const current = stripLang(usePathname() || '/');

  const items: { key: string; label: string; icon: React.ElementType; path?: string; active: boolean }[] = [
    { key: 'home', label: t.nav.home, icon: Home, path: '/', active: current === '/' },
    { key: 'blog', label: t.nav.articles, icon: BookOpen, path: '/blog', active: current === '/blog' || current.startsWith('/blog/') || current.startsWith('/post/') },
    { key: 'search', label: t.nav.search, icon: Search, active: false },
    { key: 'qa', label: t.nav.qa, icon: MessageCircleQuestion, path: '/qa', active: current === '/qa' },
  ];

  return (
    <nav
      aria-label="Quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-2 sm:px-6 pb-[max(env(safe-area-inset-bottom),0.5rem)] pointer-events-none"
    >
      <div className="pointer-events-auto max-w-xl mx-auto bg-white/95 backdrop-blur-md border border-stone-200 rounded-2xl shadow-[0_-6px_28px_-10px_rgba(6,78,59,0.35)]">
        <ul className="grid grid-cols-4">
          {items.map(({ key, label, icon: Icon, path, active }) => {
            const inner = (
              <>
                <span
                  className={`flex items-center justify-center rounded-full transition-all duration-300 ${
                    active
                      ? 'w-12 h-12 -mt-7 bg-gradient-to-br from-emerald-600 to-emerald-900 text-amber-100 shadow-lg ring-4 ring-white'
                      : 'w-8 h-8 text-stone-500 group-hover:text-emerald-800'
                  }`}
                >
                  <Icon className={active ? 'w-5 h-5' : 'w-[22px] h-[22px]'} strokeWidth={active ? 2.2 : 1.8} />
                </span>
                <span className={`mt-0.5 text-[12.5px] leading-tight whitespace-nowrap ${active ? 'text-emerald-900 font-bold' : 'text-stone-600'}`}>{label}</span>
              </>
            );
            const cls = 'group w-full h-16 flex flex-col items-center justify-end pb-2';
            return (
              <li key={key}>
                {path ? (
                  <Link href={lp(path)} aria-current={active ? 'page' : undefined} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <button type="button" onClick={onOpenSearch} className={cls}>
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};
