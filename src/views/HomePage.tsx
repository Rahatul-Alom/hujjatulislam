'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage, useLocalePath } from '../context/LanguageContext';
import { Post, Category } from '../types/database';
import { PostCard } from '../components/blog/PostCard';
import { CoverImage } from '../components/blog/CoverImage';
import { ArrowRight, Loader2, Mail } from 'lucide-react';
import { api } from '../lib/api';
import { inLang, pickTodayHadis, type HadisItem, type HadisToday } from '../lib/hadisLibrary';
import type { Language } from '../lib/translations';
import { PinnedCategorySection, SectionTitle, type CategorySectionData } from '../components/home/HomeSections';
import { FeaturedBanner, HomeHero, STAR_PATTERN, type HeroHadis } from '../components/home/HomeHero';

const HOME_TX: Record<Language, { catSub: string; latestSub: string; subInvalid: string; subUnavailable: string; viewAll: string }> = {
  bn: {
    catSub: 'ইসলামি জ্ঞানের বিভিন্ন শাখা',
    latestSub: 'সাম্প্রতিক গবেষণা ও সমকালীন ভাবনা',
    subInvalid: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।',
    subUnavailable: 'এই মুহূর্তে সাবস্ক্রিপশন নেওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।',
    viewAll: 'সব দেখুন',
  },
  ar: {
    catSub: 'فروع العلوم الشرعية',
    latestSub: 'أحدث البحوث والتأملات المعاصرة',
    subInvalid: 'يرجى إدخال بريد إلكتروني صحيح.',
    subUnavailable: 'تعذّر الاشتراك حاليًا، حاول لاحقًا.',
    viewAll: 'عرض الكل',
  },
  en: {
    catSub: 'Branches of sacred Islamic knowledge',
    latestSub: 'Recent research and contemporary reflections',
    subInvalid: 'Please enter a valid email address.',
    subUnavailable: "We couldn't save your subscription right now. Please try again later.",
    viewAll: 'View all',
  },
};

interface HomePageProps {
  featured: Post | null;
  latest: Post[];
  categories: Category[];
  /** the hadis library and the admin's pick for today (Admin → হাদীছ শরীফ সংকলন) */
  hadisList?: HadisItem[];
  hadisToday?: HadisToday;
  /** the pinned categories (src/lib/homeConfig.ts) with their latest posts */
  categorySections?: CategorySectionData[];
}

/** Category tile with its cover image (falls back to a geometric placeholder when it has none) */
const CategoryTile: React.FC<{ cat: Category; index: number }> = ({ cat, index }) => {
  const { language } = useLanguage();
  const lp = useLocalePath();
  const tr = cat.translations?.[language] || cat.translations?.bn || cat.translations?.en || cat.translations?.ar;
  const name = tr?.name || cat.slug;
  return (
    <Link
      href={lp(`/category/${cat.slug}`)}
      data-reveal
      style={{ transitionDelay: `${(index % 4) * 60}ms` }}
      className="group relative block aspect-4/3 overflow-hidden rounded-2xl bg-emerald-900 shadow-sm card-lift"
    >
      <CoverImage
        src={cat.image_url}
        alt={name}
        referrerPolicy="no-referrer"
        width={600}
        height={450}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/95 via-emerald-950/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <h3 className="font-editorial text-lg sm:text-xl font-bold text-white leading-snug">{name}</h3>
        {tr?.description && <p className="hidden sm:block mt-1 text-[12.5px] text-emerald-50/80 line-clamp-2 leading-relaxed">{tr.description}</p>}
        <span className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-amber-300">
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
        </span>
      </div>
    </Link>
  );
};

export const HomePage: React.FC<HomePageProps> = ({ featured, latest, categories, hadisList = [], hadisToday = { hadith_id: null }, categorySections = [] }) => {
  const { language, t } = useLanguage();
  const lp = useLocalePath();
  const [emailSub, setEmailSub] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subBusy, setSubBusy] = useState(false);
  const [subError, setSubError] = useState('');
  const [list, setList] = useState<HadisItem[]>(hadisList);
  const [today, setToday] = useState<HadisToday>(hadisToday);
  // the rotating pick depends on the reader's own date, so it is chosen after hydration (the page itself is cached)
  const [mounted, setMounted] = useState(false);
  const htx = HOME_TX[language];

  // the cached page may be a few minutes old: fetch the library and today's pick fresh so an admin change shows at once
  useEffect(() => {
    setMounted(true);
    let alive = true;
    Promise.all([api.getHadiths(), api.getHadisToday()])
      .then(([l, t]) => {
        if (!alive) return;
        setList(l.items);
        setToday(t);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const shown: HeroHadis = (() => {
    // before hydration only an admin-pinned hadis is certain; the daily rotation waits for the reader's date
    const pick = mounted || today.hadith_id != null ? pickTodayHadis(list, today) : null;
    if (pick && (mounted || pick.id === today.hadith_id)) {
      const text = inLang(pick.text, language);
      return {
        key: `h-${pick.id}`,
        arabic: pick.arabic,
        text: language === 'ar' && pick.arabic ? '' : text.value,
        narrator: inLang(pick.narrator, text.lang).value,
        source: inLang(pick.source, text.lang).value,
        lang: text.lang,
      };
    }
    return {
      key: 'default',
      arabic: 'لا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',
      text: language === 'ar' ? '' : t.home.hadithQuote.replace(/^«|»$/g, ''),
      narrator: t.home.hadithNarrator,
      source: t.home.hadithRef,
      lang: language,
    };
  })();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSub.trim() || subBusy) return;
    setSubBusy(true);
    setSubError('');
    const res = await api.subscribeNewsletter(emailSub, language);
    setSubBusy(false);
    if (res === 'ok') {
      setSubscribed(true);
      setEmailSub('');
    } else {
      setSubError(res === 'invalid' ? htx.subInvalid : htx.subUnavailable);
    }
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 1. HERO: message, search, topics, today's hadis, quick actions, prayer times */}
      <HomeHero categories={categories} hadis={shown} />

      {/* 2. FEATURED BANNER */}
      {featured && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-10">
          <FeaturedBanner post={featured} />
        </section>
      )}

      {/* 3. PINNED CATEGORY SECTIONS (আক্বীদাহ, ফিক্বহ, ইসলামী আমল) — each in its own design */}
      {categorySections.map((sec, i) => (
        <PinnedCategorySection key={sec.category.id} index={i} {...sec} />
      ))}

      {/* 4. CATEGORIES with their images */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <SectionTitle title={t.home.browseCategories} sub={htx.catSub} href={lp('/categories')} linkLabel={htx.viewAll} />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {categories.map((cat, i) => (
              <CategoryTile key={cat.id} cat={cat} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* 5. LATEST PUBLICATIONS */}
      {latest.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <SectionTitle title={t.home.latestArticles} sub={htx.latestSub} href={lp('/blog')} linkLabel={t.home.viewAllArticles} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {latest.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* 6. NEWSLETTER */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden bg-emerald-950 text-stone-100 rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-xl">
          <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: STAR_PATTERN, backgroundSize: '64px 64px' }} />
          <div className="relative max-w-xl mx-auto space-y-2">
            <span className="mx-auto mb-2 w-12 h-12 rounded-2xl bg-amber-400 text-emerald-950 flex items-center justify-center">
              <Mail className="w-6 h-6" />
            </span>
            <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white">{t.home.newsletterTitle}</h3>
            <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed">{t.home.newsletterSubtitle}</p>
          </div>

          {subscribed ? (
            <div className="relative anim-pop p-4 bg-emerald-900/60 border border-emerald-700 rounded-xl text-emerald-200 text-sm max-w-md mx-auto">
              {t.home.subscribeSuccess}
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="relative flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
              <input
                type="email"
                value={emailSub}
                onChange={(e) => setEmailSub(e.target.value)}
                placeholder={t.home.newsletterPlaceholder}
                required
                disabled={subBusy}
                aria-invalid={!!subError}
                className="flex-1 px-4 py-3 text-sm bg-white/10 border border-white/20 rounded-xl text-white placeholder-emerald-100/50 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={subBusy}
                className="px-6 py-3 text-sm font-bold text-emerald-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-70 rounded-xl transition-colors inline-flex items-center justify-center gap-2"
              >
                {subBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                {t.home.subscribeBtn}
              </button>
            </form>
          )}
          {subError && !subscribed && (
            <p className="relative text-sm text-amber-200" role="alert">
              {subError}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
