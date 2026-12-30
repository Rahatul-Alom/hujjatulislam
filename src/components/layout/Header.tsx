'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';
import { rememberLang, stripLang, switchLangPath } from '../../lib/i18n';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  Globe,
  User,
  LogIn,
  LogOut,
  Shield,
  Menu,
  X,
  ChevronDown,
  Moon,
  Home,
  BookOpen,
  LayoutGrid,
  MessageCircleQuestion,
  Sparkles,
  Info,
  UserPlus,
  LayoutDashboard,
} from 'lucide-react';
import { Language } from '../../lib/translations';
import { hijriLong } from '../../lib/islamic/hijri';
import { TOOLS } from '../../lib/islamic/tools';
import { NAV_FLAGS } from '../../lib/navConfig';
import { PINNED_CATEGORY_IDS } from '../../lib/homeConfig';
import { BrandMark } from './BrandMark';

/** what the header needs to know about a category */
export interface NavCategory {
  id?: string;
  slug: string;
  name: Partial<Record<Language, string>>;
}

interface HeaderProps {
  onOpenSearch: () => void;
  categories?: NavCategory[];
}

const LANG_OPTIONS: { code: Language; label: string; cls?: string }[] = [
  { code: 'bn', label: 'বাংলা (Bengali)' },
  { code: 'ar', label: 'العربية (Arabic)', cls: 'font-arabic text-sm' },
  { code: 'en', label: 'English' },
];

type MenuName = 'lang' | 'user' | 'tools' | 'cats' | null;

export const Header: React.FC<HeaderProps> = ({ onOpenSearch, categories = [] }) => {
  const { language, t, direction } = useLanguage();
  const lp = useLocalePath();
  const pathname = usePathname() || '/';
  const currentPath = stripLang(pathname);
  const { profile, isAdmin, isDemoMode, toggleDemoAdmin, signOut } = useAuth();
  const [menu, setMenu] = useState<MenuName>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hijri, setHijri] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const root = useRef<HTMLElement>(null);

  // today's Hijri date (client only: avoids a server/client timezone mismatch)
  useEffect(() => {
    setHijri(hijriLong(new Date(), language));
  }, [language]);

  // close every menu on navigation
  useEffect(() => {
    setMenu(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  // close dropdowns on outside click / Escape
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(null);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  // a soft shadow once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggle = (m: MenuName) => setMenu((cur) => (cur === m ? null : m));
  const side = direction === 'rtl' ? 'left-0' : 'right-0';
  const start = direction === 'rtl' ? 'right-0' : 'left-0';
  const toolPaths = TOOLS.map((x) => x.path);
  const toolsActive = currentPath === '/tools' || toolPaths.includes(currentPath);

  const catName = (c: NavCategory) => c.name[language] || c.name.bn || c.name.en || c.name.ar || c.slug;
  // আক্বীদাহ, ফিক্বহ, ইসলামী আমল … get their own tabs (src/lib/homeConfig.ts)
  const pinnedCats = PINNED_CATEGORY_IDS.map((id) => categories.find((c) => c.id === String(id))).filter(
    (c): c is NavCategory => !!c,
  );
  const pinnedPaths = pinnedCats.map((c) => `/category/${c.slug}`);
  const catsActive =
    currentPath === '/categories' || (currentPath.startsWith('/category/') && !pinnedPaths.includes(currentPath));

  const pill = (active: boolean, display = 'inline-flex') =>
    `relative ${display} items-center gap-1.5 px-3 py-2 rounded-full whitespace-nowrap transition-colors ${
      active ? 'bg-emerald-50 text-emerald-900 font-semibold ring-1 ring-emerald-100' : 'text-stone-700 hover:text-emerald-900 hover:bg-stone-50'
    }`;
  const dropPanel = `anim-slide-down absolute top-full mt-2 bg-white border border-stone-200 rounded-xl shadow-xl p-2 z-50 ${start}`;

  return (
    <header ref={root} className={`sticky top-0 z-40 transition-shadow duration-300 ${scrolled ? 'shadow-[0_8px_24px_-16px_rgba(0,0,0,0.35)]' : ''}`}>
      {/* ---------- top strip: Bismillah + Hijri date · language · account ---------- */}
      <div className="bg-emerald-950 text-emerald-50/90 text-xs">
        <div className="max-w-7xl 2xl:max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span lang="ar" dir="rtl" className="hidden sm:inline font-arabic text-sm text-amber-300 leading-none">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </span>
            <span className="hidden sm:inline w-px h-3.5 bg-emerald-700" aria-hidden="true" />
            {hijri && (
              <span className="flex items-center gap-1.5 truncate anim-fade-in">
                <Moon className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span className="truncate">{hijri}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            {/* Language switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggle('lang')}
                className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-emerald-900 transition-colors"
                aria-expanded={menu === 'lang'}
                aria-label={t.common.language}
              >
                <Globe className="w-3.5 h-3.5 text-amber-300" />
                <span data-no-autotranslate className="font-semibold">{language === 'bn' ? 'বাংলা' : language === 'ar' ? 'العربية' : 'EN'}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>
              {menu === 'lang' && (
                <div className={`anim-slide-down absolute top-full mt-1.5 w-44 bg-white border border-stone-200 rounded-xl shadow-xl py-1.5 z-50 text-sm ${side}`}>
                  {LANG_OPTIONS.map((o) => (
                    <Link
                      key={o.code}
                      href={switchLangPath(pathname, o.code)}
                      hrefLang={o.code}
                      lang={o.code}
                      onClick={() => {
                        rememberLang(o.code);
                        setMenu(null);
                      }}
                      className={`w-full px-3.5 py-2 hover:bg-stone-50 flex items-center justify-between ${o.cls || ''} ${
                        language === o.code ? 'font-bold text-emerald-900 bg-emerald-50/60' : 'text-stone-700'
                      }`}
                    >
                      <span data-no-autotranslate>{o.label}</span>
                      {language === o.code && <span className="text-emerald-800">✓</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {!profile && (
              <>
                <span className="w-px h-3.5 bg-emerald-700" aria-hidden="true" />
                <Link href={lp('/login')} rel="nofollow" className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-emerald-900 transition-colors">
                  <LogIn className="w-3.5 h-3.5 text-amber-300" />
                  <span>{t.nav.login}</span>
                </Link>
                <Link
                  href={lp('/register')}
                  rel="nofollow"
                  className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-md text-amber-300 hover:bg-emerald-900 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{t.nav.register}</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ---------- main bar ---------- */}
      <div className="bg-white/95 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-7xl 2xl:max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-[4.5rem] gap-3">
            {/* Brand */}
            <Link href={lp('/')} aria-label={t.brandName} className="group flex items-center gap-2.5 focus:outline-none shrink-0">
              <BrandMark className="transition-transform duration-300 group-hover:-rotate-6" />
              <span className="leading-tight">
                <span className="block font-editorial text-xl sm:text-2xl font-bold tracking-tight text-emerald-950 whitespace-nowrap">
                  {t.brandName}
                </span>
                <span className="hidden min-[2100px]:block text-[12.5px] text-stone-500 whitespace-nowrap">{t.brandTagline}</span>
              </span>
            </Link>

            {/* Desktop navigation */}
            <nav aria-label="Main" className="hidden lg:flex min-w-0 items-center gap-0.5 xl:gap-1 text-[15px]">
              <Link href={lp('/')} aria-current={currentPath === '/' ? 'page' : undefined} className={pill(currentPath === '/')}>
                <Home className="w-4 h-4 hidden 2xl:block" aria-hidden="true" />
                {t.nav.home}
              </Link>
              <Link href={lp('/blog')} aria-current={currentPath === '/blog' ? 'page' : undefined} className={pill(currentPath === '/blog')}>
                <BookOpen className="w-4 h-4 hidden 2xl:block" aria-hidden="true" />
                {t.nav.articles}
              </Link>

              {/* Pinned category tabs (wide screens; they are inside the categories menu too) */}
              {pinnedCats.map((c) => {
                const path = `/category/${c.slug}`;
                const active = currentPath === path;
                return (
                  <Link key={c.slug} href={lp(path)} aria-current={active ? 'page' : undefined} className={pill(active, 'hidden 2xl:inline-flex')}>
                    {catName(c)}
                  </Link>
                );
              })}

              {/* Categories dropdown (every category) */}
              <div className="relative">
                <button type="button" onClick={() => toggle('cats')} aria-expanded={menu === 'cats'} aria-haspopup="menu" className={pill(catsActive)}>
                  <LayoutGrid className="w-4 h-4 hidden 2xl:block" aria-hidden="true" />
                  {t.nav.categories}
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${menu === 'cats' ? 'rotate-180' : ''}`} />
                </button>
                {menu === 'cats' && (
                  <div role="menu" className={`${dropPanel} w-64`}>
                    {categories.map((c) => {
                      const href = `/category/${c.slug}`;
                      return (
                        <Link
                          key={c.slug}
                          role="menuitem"
                          href={lp(href)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[15px] transition-colors ${
                            currentPath === href ? 'bg-emerald-50 text-emerald-950 font-semibold' : 'text-stone-700 hover:bg-emerald-50/70 hover:text-stone-950'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 shrink-0" aria-hidden="true" />
                          {catName(c)}
                        </Link>
                      );
                    })}
                    <Link href={lp('/categories')} className="block mt-1 pt-2 px-3 pb-1 border-t border-stone-100 text-sm font-semibold text-emerald-900 hover:underline">
                      {t.search.allCategories} →
                    </Link>
                  </div>
                )}
              </div>

              <Link href={lp('/qa')} aria-current={currentPath === '/qa' ? 'page' : undefined} className={pill(currentPath === '/qa')}>
                <MessageCircleQuestion className="w-4 h-4 hidden 2xl:block" aria-hidden="true" />
                {t.nav.qa}
              </Link>

              {/* Islamic tools dropdown (switch: src/lib/navConfig.ts) */}
              {NAV_FLAGS.tools && (
                <div className="relative">
                  <button type="button" onClick={() => toggle('tools')} aria-expanded={menu === 'tools'} aria-haspopup="menu" className={pill(toolsActive)}>
                    <Sparkles className="w-4 h-4 hidden 2xl:block" aria-hidden="true" />
                    {t.nav.tools}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${menu === 'tools' ? 'rotate-180' : ''}`} />
                  </button>
                  {menu === 'tools' && (
                    <div role="menu" className={`${dropPanel} w-80`}>
                      {TOOLS.map((tool) => (
                        <Link
                          key={tool.path}
                          role="menuitem"
                          href={lp(tool.path)}
                          className={`flex items-start gap-3 p-2.5 rounded-lg hover:bg-emerald-50/70 transition-colors ${currentPath === tool.path ? 'bg-emerald-50' : ''}`}
                        >
                          <span className="w-9 h-9 shrink-0 rounded-lg bg-emerald-900 text-amber-200 flex items-center justify-center font-arabic text-base">
                            {tool.glyph}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[15px] font-semibold text-stone-900">{tool.title(t, language)}</span>
                            <span className="block text-[12.5px] text-stone-500 leading-snug line-clamp-2 font-normal">{tool.desc[language]}</span>
                          </span>
                        </Link>
                      ))}
                      <Link href={lp('/tools')} className="block mt-1 px-3 py-2 text-sm font-semibold text-emerald-900 hover:underline">
                        {t.nav.tools} →
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <Link href={lp('/about')} aria-current={currentPath === '/about' ? 'page' : undefined} className={pill(currentPath === '/about', 'hidden xl:inline-flex')}>
                <Info className="w-4 h-4 hidden 2xl:block" aria-hidden="true" />
                {t.nav.about}
              </Link>
              {NAV_FLAGS.contact && (
                <Link href={lp('/contact')} className={pill(currentPath === '/contact', 'hidden xl:inline-flex')}>
                  {t.nav.contact}
                </Link>
              )}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label={t.nav.search}
                className="hidden lg:flex w-10 h-10 items-center justify-center text-stone-600 hover:text-emerald-900 hover:bg-emerald-50 rounded-full border border-stone-200 transition-colors"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>

              {/* Account: the admin panel link lives in this menu (only administrators see it) */}
              {profile ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => toggle('user')}
                    aria-expanded={menu === 'user'}
                    aria-label={profile.full_name}
                    className="relative flex items-center p-0.5 rounded-full hover:ring-2 hover:ring-emerald-200 transition"
                  >
                    {profile.avatar_url ? (
                      <img src={profile.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow ring-1 ring-stone-200" />
                    ) : (
                      <span className="w-10 h-10 rounded-full bg-emerald-900 text-white flex items-center justify-center font-bold text-sm shadow">
                        {(profile.full_name || '?').charAt(0)}
                      </span>
                    )}
                    {isAdmin && (
                      <span className="absolute -bottom-0.5 -end-0.5 w-4 h-4 rounded-full bg-amber-400 ring-2 ring-white flex items-center justify-center" title={t.auth.adminBadge}>
                        <Shield className="w-2.5 h-2.5 text-emerald-950" />
                      </span>
                    )}
                  </button>

                  {menu === 'user' && (
                    <div className={`anim-slide-down absolute mt-2 w-64 bg-white border border-stone-200 rounded-xl shadow-xl overflow-hidden z-50 text-sm ${side}`}>
                      <div className="px-4 py-3 bg-gradient-to-br from-emerald-900 to-emerald-950 text-white">
                        <p className="font-semibold truncate">{profile.full_name}</p>
                        <p className="text-[12.5px] text-emerald-100/80 truncate">{profile.email}</p>
                        <div className="mt-1.5 flex items-center justify-between">
                          <span className="text-[11.5px] px-2 py-0.5 rounded-full bg-white/10 text-amber-200 font-semibold">
                            {isAdmin ? t.auth.adminBadge : t.auth.userBadge}
                          </span>
                          {isDemoMode && (
                            <button type="button" onClick={toggleDemoAdmin} className="text-[11.5px] text-amber-200 underline">
                              Switch to {isAdmin ? 'Reader' : 'Admin'} (demo)
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="p-1.5">
                        {isAdmin && (
                          <Link
                            href={lp('/admin')}
                            rel="nofollow"
                            className="w-full px-3 py-2.5 rounded-lg bg-emerald-50 text-emerald-900 font-semibold flex items-center gap-2.5 hover:bg-emerald-100 transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4" />
                            <span>{t.nav.admin}</span>
                          </Link>
                        )}
                        <Link href={lp('/profile')} rel="nofollow" className="w-full px-3 py-2.5 rounded-lg hover:bg-stone-50 text-stone-700 flex items-center gap-2.5">
                          <User className="w-4 h-4 text-stone-400" />
                          <span>{t.nav.profile}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setMenu(null);
                            signOut();
                          }}
                          className="w-full text-start px-3 py-2.5 rounded-lg hover:bg-red-50 text-red-700 flex items-center gap-2.5"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>{t.nav.logout}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href={lp('/login')}
                  rel="nofollow"
                  className="hidden lg:flex items-center gap-1.5 px-4 h-10 text-sm font-semibold text-white bg-emerald-900 hover:bg-emerald-800 rounded-full shadow-sm transition-all active:scale-95 whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.nav.login}</span>
                </Link>
              )}

              {/* Menu button (phones & tablets) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="lg:hidden w-10 h-10 flex items-center justify-center text-stone-700 hover:bg-stone-100 rounded-full border border-stone-200"
                aria-label="Toggle navigation"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Drawer (phones & tablets): everything the bottom bar does not hold */}
          {mobileMenuOpen && (
            <div className="anim-slide-down lg:hidden pb-5 pt-3 border-t border-stone-200 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { label: t.nav.home, path: '/' },
                  { label: t.nav.articles, path: '/blog' },
                  ...pinnedCats.map((c) => ({ label: catName(c), path: `/category/${c.slug}` })),
                  { label: t.nav.qa, path: '/qa' },
                  { label: t.nav.about, path: '/about' },
                  ...(NAV_FLAGS.contact ? [{ label: t.nav.contact, path: '/contact' }] : []),
                ].map((link) => (
                  <Link
                    key={link.path}
                    href={lp(link.path)}
                    className={`px-3 py-2.5 text-[15px] rounded-xl border text-center ${
                      currentPath === link.path ? 'font-bold text-emerald-950 bg-emerald-50 border-emerald-200' : 'text-stone-700 border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div>
                <p className="px-1 pb-2 text-[12.5px] uppercase tracking-widest text-stone-400 font-semibold">
                  <Link href={lp('/categories')}>{t.nav.categories}</Link>
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {categories.map((c) => {
                    const href = `/category/${c.slug}`;
                    return (
                      <Link
                        key={c.slug}
                        href={lp(href)}
                        className={`px-3 py-2 text-sm rounded-lg truncate ${
                          currentPath === href ? 'font-bold text-emerald-950 bg-stone-100' : 'text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        {catName(c)}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {NAV_FLAGS.tools && (
                <div>
                  <p className="px-1 pb-2 text-[12.5px] uppercase tracking-widest text-stone-400 font-semibold">
                    <Link href={lp('/tools')}>{t.nav.tools}</Link>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {TOOLS.map((tool) => (
                      <Link
                        key={tool.path}
                        href={lp(tool.path)}
                        className={`flex items-center gap-2 px-2.5 py-2 text-sm rounded-lg ${
                          currentPath === tool.path ? 'font-bold text-emerald-950 bg-stone-100' : 'text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        <span className="w-7 h-7 shrink-0 rounded-md bg-emerald-900 text-amber-200 flex items-center justify-center font-arabic text-xs">{tool.glyph}</span>
                        <span className="truncate">{tool.title(t, language)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {!profile && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link href={lp('/login')} rel="nofollow" className="px-3 py-2.5 rounded-xl bg-emerald-900 text-white text-center text-sm font-semibold">
                    {t.nav.login}
                  </Link>
                  <Link href={lp('/register')} rel="nofollow" className="px-3 py-2.5 rounded-xl border border-emerald-900 text-emerald-900 text-center text-sm font-semibold">
                    {t.nav.register}
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
