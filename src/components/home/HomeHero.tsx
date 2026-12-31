'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Eye, MapPin, MessageCircleQuestion, Quote, Search, Sparkles } from 'lucide-react';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';
import type { Language } from '../../lib/translations';
import type { Category, Post } from '../../types/database';
import { CITIES, PRAYER_ORDER, calcPrayerTimes, civilDate, tzOffsetHours, type PrayerName } from '../../lib/islamic/prayer';
import { localDigits } from '../../lib/islamic/hijri';
import { postRef, postUrlPath } from '../../lib/slug';
import { CoverImage } from '../blog/CoverImage';
import { TimeAgo } from '../blog/TimeAgo';
import { NAV_FLAGS } from '../../lib/navConfig';

const TX: Record<
  Language,
  {
    searchPh: string;
    searchBtn: string;
    popular: string;
    hadis: string;
    ask: [string, string];
    tools: [string, string];
    all: [string, string];
    prayer: string;
    next: string;
    names: Record<PrayerName, string>;
    featured: string;
    readFull: string;
  }
> = {
  bn: {
    searchPh: 'প্রবন্ধ, বিষয় বা মাসআলা লিখে খুঁজুন… (যেমন: নামায, যাকাত, রোযা)',
    searchBtn: 'খুঁজুন',
    popular: 'জনপ্রিয় বিষয়:',
    hadis: 'আজকের হাদীছ শরীফ',
    ask: ['প্রশ্ন করুন', 'আপনার দ্বীনি জিজ্ঞাসা পাঠান, উত্তর প্রকাশিত হবে'],
    tools: ['ইসলামিক টুলস', 'নামাযের সময়, দোয়া, তাসবিহ ও যাকাত হিসাব'],
    all: ['সকল প্রবন্ধ', 'পবিত্র কুরআন শরীফ ও সুন্নাহ শরীফের আলোকে গবেষণামূলক লেখা'],
    prayer: 'নামাযের সময়সূচি',
    next: 'পরবর্তী',
    names: { fajr: 'ফজর', sunrise: 'সূর্যোদয়', dhuhr: 'যোহর', asr: 'আসর', maghrib: 'মাগরিব', isha: 'এশা' },
    featured: 'নির্বাচিত প্রবন্ধ',
    readFull: 'পুরো লেখা পড়ুন',
  },
  ar: {
    searchPh: 'ابحث عن مقال أو موضوع أو مسألة… (مثل: الصلاة، الزكاة، الصوم)',
    searchBtn: 'ابحث',
    popular: 'مواضيع شائعة:',
    hadis: 'حديث اليوم',
    ask: ['اسأل سؤالًا', 'أرسل سؤالك الشرعي وسيُنشر الجواب'],
    tools: ['أدوات إسلامية', 'مواقيت الصلاة والأدعية والتسبيح وحساب الزكاة'],
    all: ['جميع المقالات', 'بحوث في ضوء الكتاب والسنة'],
    prayer: 'مواقيت الصلاة',
    next: 'التالية',
    names: { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' },
    featured: 'مقال مختار',
    readFull: 'اقرأ المقال كاملًا',
  },
  en: {
    searchPh: 'Search articles, topics or rulings… (e.g. salah, zakat, fasting)',
    searchBtn: 'Search',
    popular: 'Popular topics:',
    hadis: 'Hadis of the Day',
    ask: ['Ask a question', 'Send your religious question; the answer is published'],
    tools: ['Islamic tools', 'Prayer times, duas, tasbih and zakat calculator'],
    all: ['All articles', 'Research in the light of the Quran and Sunnah'],
    prayer: 'Prayer times',
    next: 'Next',
    names: { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' },
    featured: 'Featured article',
    readFull: 'Read the full article',
  },
};

const LOCALE: Record<Language, string> = { bn: 'bn-BD', ar: 'ar-EG', en: 'en-US' };

/** 8-point star lattice used as a faint texture on the dark sections */
export const STAR_PATTERN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23fcd34d' stroke-width='1'%3E%3Cpath d='M32 8l7 17 17 7-17 7-7 17-7-17-17-7 17-7z'/%3E%3Cpath d='M32 18l4 10 10 4-10 4-4 10-4-10-10-4 10-4z' opacity='.6'/%3E%3C/g%3E%3C/svg%3E\")";

export interface HeroHadis {
  key: string;
  arabic: string;
  text: string;
  narrator: string;
  source: string;
  lang: Language;
}

/** Ask SiteShell to open the search dialog with a query already typed in. */
const openSearch = (query: string) => window.dispatchEvent(new CustomEvent('albayan:open-search', { detail: { query } }));

/* ------------------------------------------------------------------ */
/* Prayer-time strip                                                   */
/* ------------------------------------------------------------------ */

const PrayerStrip: React.FC = () => {
  const { language } = useLanguage();
  const tx = TX[language];
  const [cityId, setCityId] = useState('dhaka');
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('albayan:city');
      if (saved && CITIES.some((c) => c.id === saved)) setCityId(saved);
    } catch {}
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const city = CITIES.find((c) => c.id === cityId) || CITIES[0];
  const times = useMemo(() => {
    if (!now) return null;
    const day = civilDate(city.tz, now);
    return calcPrayerTimes({ lat: city.lat, lng: city.lng, tz: tzOffsetHours(city.tz, now), ...day, method: city.method, asr: city.asr });
  }, [city, now]);

  const prayers = PRAYER_ORDER.filter((p) => p !== 'sunrise');
  const next = times && now ? prayers.find((p) => times[p].getTime() > now.getTime()) || 'fajr' : null;
  const fmt = (d: Date) => d.toLocaleTimeString(LOCALE[language], { hour: 'numeric', minute: '2-digit', timeZone: city.tz });

  return (
    <div className="relative border-t border-white/10 bg-black/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
            <Clock className="w-4 h-4" /> {tx.prayer}
          </span>
          <label className="relative flex items-center">
            <MapPin className="w-3.5 h-3.5 text-emerald-200 absolute start-2.5 pointer-events-none" />
            <select
              value={city.id}
              onChange={(e) => {
                setCityId(e.target.value);
                try {
                  localStorage.setItem('albayan:city', e.target.value);
                } catch {}
              }}
              aria-label={tx.prayer}
              className="appearance-none ps-7 pe-6 py-1.5 rounded-lg bg-white/10 border border-white/15 text-white text-sm focus:outline-none focus:border-amber-300"
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.id} className="text-stone-900">
                  {c.name[language]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <ul className="grid grid-cols-5 gap-1.5 sm:gap-2 flex-1">
          {prayers.map((p) => {
            const isNext = p === next;
            return (
              <li
                key={p}
                className={`rounded-xl px-1.5 py-2 text-center border transition-colors ${
                  isNext ? 'bg-amber-400 text-emerald-950 border-amber-300 shadow-lg shadow-amber-500/20' : 'bg-white/5 border-white/10 text-white'
                }`}
              >
                <span className={`block text-[12.5px] leading-tight ${isNext ? 'font-bold' : 'text-emerald-100/80'}`}>
                  {tx.names[p]}
                  {isNext && <span className="hidden xl:inline"> · {tx.next}</span>}
                </span>
                <span className="block text-sm sm:text-base font-semibold tabular-nums mt-0.5 min-h-[1.5em]">{times ? fmt(times[p]) : ''}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export const HomeHero: React.FC<{ categories: Category[]; hadis: HeroHadis }> = ({ categories, hadis }) => {
  const { language, t } = useLanguage();
  const lp = useLocalePath();
  const tx = TX[language];
  const [q, setQ] = useState('');

  const actions = [
    { href: '/qa', icon: MessageCircleQuestion, title: tx.ask[0], sub: tx.ask[1], tone: 'bg-amber-400 text-emerald-950' },
    ...(NAV_FLAGS.tools ? [{ href: '/tools', icon: Sparkles, title: tx.tools[0], sub: tx.tools[1], tone: 'bg-emerald-400 text-emerald-950' }] : []),
    { href: '/blog', icon: BookOpen, title: tx.all[0], sub: tx.all[1], tone: 'bg-teal-300 text-emerald-950' },
  ];

  return (
    <section className="relative overflow-hidden bg-emerald-950 text-white">
      {/* texture + glows */}
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: STAR_PATTERN, backgroundSize: '64px 64px' }} />
      <div aria-hidden="true" className="absolute -top-40 -start-40 w-[34rem] h-[34rem] rounded-full bg-emerald-600/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-48 end-0 w-[30rem] h-[30rem] rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* left: message + search */}
          <div className="lg:col-span-7 space-y-6 anim-fade-up">
            <span
              lang="ar"
              dir="rtl"
              title="Ta-Ha 20:114"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-300/40 bg-amber-300/10 font-arabic text-lg text-amber-200"
            >
              <span aria-hidden="true">۞</span> وَقُل رَّبِّ زِدْنِي عِلْمًا
            </span>
            <div className="space-y-3">
              <p className="text-amber-300 font-semibold tracking-wide">{t.home.heroKicker}</p>
              <h1 className="font-editorial text-4xl sm:text-5xl xl:text-6xl font-bold leading-[1.4] sm:leading-[1.35] balance">{t.home.heroTitle}</h1>
              <p className="text-emerald-100/80 text-base sm:text-lg leading-relaxed max-w-2xl">{t.home.heroSubtitle}</p>
            </div>

            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                openSearch(q.trim());
              }}
              className="flex items-center gap-2 p-1.5 bg-white rounded-2xl shadow-2xl shadow-black/30 max-w-2xl"
            >
              <Search className="w-5 h-5 text-emerald-800 ms-3 shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={tx.searchPh}
                aria-label={t.nav.search}
                className="flex-1 min-w-0 bg-transparent px-1 py-2.5 text-stone-900 placeholder:text-stone-400 text-[15px] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 px-5 sm:px-6 py-2.5 rounded-xl bg-gradient-to-br from-emerald-700 to-emerald-900 text-white font-semibold hover:from-emerald-600 transition-colors"
              >
                {tx.searchBtn}
              </button>
            </form>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-amber-200/90 font-semibold">{tx.popular}</span>
                {categories.slice(0, 7).map((c) => {
                  const name = c.translations?.[language]?.name || c.translations?.bn?.name || c.slug;
                  return (
                    <Link
                      key={c.id}
                      href={lp(`/category/${c.slug}`)}
                      className="px-3 py-1 rounded-full bg-white/[0.07] border border-white/15 text-emerald-50 hover:bg-amber-300 hover:text-emerald-950 hover:border-amber-300 transition-colors"
                    >
                      {name}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* right: today's hadis */}
          <aside className="lg:col-span-5 anim-fade-up" style={{ animationDelay: '120ms' }}>
            <div className="relative rounded-3xl border border-white/15 bg-white/[0.06] backdrop-blur-sm p-6 sm:p-8 shadow-2xl shadow-black/20">
              <Quote aria-hidden="true" className="absolute top-5 end-5 w-12 h-12 text-amber-300/15" />
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300 text-emerald-950 font-bold whitespace-nowrap shrink-0">
                  <Sparkles className="w-3.5 h-3.5" /> {tx.hadis}
                </span>
                {hadis.source && (
                  <span className="min-w-0 pe-10 text-emerald-100/70 text-end text-[12.5px]" lang={hadis.lang} dir="auto">
                    {hadis.source}
                  </span>
                )}
              </div>
              <div key={hadis.key} className="mt-6 space-y-5 anim-fade-in">
                {hadis.arabic && (
                  <p dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-[1.7rem] leading-[2.1] text-amber-100 whitespace-pre-line" style={{ textAlign: 'right' }}>
                    {hadis.arabic}
                  </p>
                )}
                {hadis.text && !(language === 'ar' && hadis.lang === 'ar' && hadis.arabic) && (
                  <p lang={hadis.lang} dir="auto" className="text-lg leading-relaxed text-white/90 whitespace-pre-line">
                    «{hadis.text}»
                  </p>
                )}
                {hadis.narrator && (
                  <p lang={hadis.lang} dir="auto" className="text-sm text-emerald-100/70 border-s-2 border-amber-300/60 ps-3">
                    {hadis.narrator}
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* quick actions */}
        <div className={`mt-10 grid grid-cols-1 ${actions.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-3 sm:gap-4 stagger`}>
          {actions.map(({ href, icon: Icon, title, sub, tone }) => (
            <Link
              key={href}
              href={lp(href)}
              className="group flex items-center gap-3 lg:gap-4 p-4 lg:p-5 rounded-2xl bg-white/[0.06] border border-white/10 hover:bg-white/[0.1] hover:border-amber-300/40 transition-colors"
            >
              <span className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center shadow-lg ${tone}`}>
                <Icon className="w-6 h-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold">{title}</span>
                <span className="block text-sm text-emerald-100/70 leading-snug">{sub}</span>
              </span>
              <ArrowRight className="w-5 h-5 text-amber-300 shrink-0 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
            </Link>
          ))}
        </div>
      </div>

      <PrayerStrip />
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Featured banner                                                     */
/* ------------------------------------------------------------------ */

export const FeaturedBanner: React.FC<{ post: Post }> = ({ post }) => {
  const { language } = useLanguage();
  const lp = useLocalePath();
  const tx = TX[language];
  const textLang = (post.translations?.[language] ? language : (['bn', 'en', 'ar'] as const).find((l) => post.translations?.[l])) as
    | Language
    | undefined;
  const tr = textLang ? post.translations?.[textLang] : undefined;
  if (!tr || !textLang) return null;
  const dir = textLang === 'ar' ? 'rtl' : 'ltr';
  const href = lp(`/post/${postUrlPath(postRef(post))}`);

  return (
    <article className="group relative grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-900 to-emerald-950 text-white shadow-xl shadow-emerald-950/20 anim-fade-up">
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: STAR_PATTERN, backgroundSize: '64px 64px' }} />
      <div className="relative lg:col-span-6 aspect-16/10 lg:aspect-auto lg:min-h-[24rem] overflow-hidden">
        <CoverImage
          src={post.featured_image}
          alt={tr.title}
          referrerPolicy="no-referrer"
          width={1200}
          height={750}
          decoding="async"
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-l from-emerald-950/70 via-transparent to-transparent" />
      </div>
      <div className="relative lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-emerald-950 font-bold">
            <Sparkles className="w-3.5 h-3.5" /> {tx.featured}
          </span>
          {post.category?.name && <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15">{post.category.name}</span>}
        </div>
        <h2 lang={textLang} dir={dir} className="font-editorial text-2xl sm:text-3xl xl:text-4xl font-bold leading-tight balance">
          <Link href={href} className="after:absolute after:inset-0 focus:outline-none focus-visible:underline">
            {tr.title}
          </Link>
        </h2>
        {tr.excerpt && (
          <p lang={textLang} dir={dir} className="text-emerald-100/85 text-base sm:text-lg leading-relaxed line-clamp-3">
            {tr.excerpt}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-4 text-sm text-emerald-100/75">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> <TimeAgo date={post.published_at} lang={language} />
            </span>
            <span className="flex items-center gap-1.5 tabular-nums">
              <Eye className="w-4 h-4" /> {localDigits(post.view_count || 0, language)}
            </span>
          </div>
          <span className="relative z-10 pointer-events-none inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-emerald-950 font-bold group-hover:bg-amber-300 transition-colors">
            {tx.readFull}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </span>
        </div>
      </div>
    </article>
  );
};
