'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock } from 'lucide-react';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';
import { postRef, postUrlPath } from '../../lib/slug';
import type { Category, Post } from '../../types/database';
import type { Language } from '../../lib/translations';
import { CoverImage } from '../blog/CoverImage';
import { TimeAgo } from '../blog/TimeAgo';

const TX: Record<Language, { latest: string; latestSub: string; viewAll: string; empty: string; readMore: string }> = {
  bn: {
    latest: 'সর্বশেষ',
    latestSub: 'সদ্য প্রকাশিত লেখা',
    viewAll: 'সব দেখুন',
    empty: 'এই বিভাগে শীঘ্রই লেখা প্রকাশিত হবে।',
    readMore: 'পড়ুন',
  },
  ar: {
    latest: 'الأحدث',
    latestSub: 'أحدث المقالات المنشورة',
    viewAll: 'عرض الكل',
    empty: 'ستُنشر مقالات في هذا القسم قريبًا.',
    readMore: 'اقرأ',
  },
  en: {
    latest: 'Latest',
    latestSub: 'Freshly published',
    viewAll: 'View all',
    empty: 'Articles in this category are coming soon.',
    readMore: 'Read',
  },
};

const DIGITS: Record<Language, string[]> = {
  bn: ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'],
  ar: ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'],
  en: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
};
const localNum = (n: number, lang: Language) =>
  String(n)
    .split('')
    .map((d) => DIGITS[lang][Number(d)] ?? d)
    .join('');

/** Post body (editor syntax) as plain text for card previews. */
function plainText(content: string | undefined, max = 420): string {
  if (!content) return '';
  const text = content
    .replace(/<\/?u>/g, '')
    .replace(/^\s{0,3}(#{1,6}|>|[-*]|\d+[.)])\s+/gm, '')
    .replace(/\*\*|\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, '')}…` : text;
}

/** Everything a card needs from a post, in the reader's language when the post has it, else its own. */
function usePostView(post: Post) {
  const { language } = useLanguage();
  const lp = useLocalePath();
  const textLang = (post.translations?.[language] ? language : (['bn', 'en', 'ar'] as const).find((l) => post.translations?.[l])) as
    | Language
    | undefined;
  const tr = textLang ? post.translations?.[textLang] : undefined;
  if (!tr || !textLang) return null;
  return {
    href: lp(`/post/${postUrlPath(postRef(post))}`),
    title: tr.title,
    excerpt: tr.excerpt,
    /** a longer preview: the excerpt when it says something, else the start of the article itself */
    summary: (tr.excerpt || '').trim().length >= 80 ? tr.excerpt : plainText(tr.content) || tr.excerpt,
    lang: textLang,
    dir: (textLang === 'ar' ? 'rtl' : 'ltr') as 'rtl' | 'ltr',
    image: post.featured_image,
    category: post.category?.name || '',
    published: post.published_at,
    /** the reader's interface language (for "৩ দিন আগে") */
    ui: language,
  };
}

const catLabel = (c: Category, lang: Language) => {
  const tr = c.translations?.[lang] || c.translations?.bn || c.translations?.en || c.translations?.ar;
  return { name: tr?.name || c.slug, description: tr?.description || '' };
};

/* ------------------------------------------------------------------ */
/* Section heading used across the home page                           */
/* ------------------------------------------------------------------ */

export const SectionTitle: React.FC<{ title: string; sub?: string; href?: string; linkLabel?: string }> = ({ title, sub, href, linkLabel }) => (
  <div className="flex items-end justify-between gap-4">
    <div className="space-y-1.5">
      <div className="flex items-center gap-2" aria-hidden="true">
        <span className="h-1 w-8 rounded-full bg-emerald-800" />
        <span className="h-1 w-3 rounded-full bg-amber-400" />
      </div>
      <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900">{title}</h2>
      {sub && <p className="text-sm text-stone-500">{sub}</p>}
    </div>
    {href && linkLabel && (
      <Link
        href={href}
        className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-emerald-900/15 text-sm font-semibold text-emerald-900 hover:bg-emerald-900 hover:text-white transition-colors"
      >
        {linkLabel}
        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
      </Link>
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/* Pinned category sections — each one with its own look              */
/* ------------------------------------------------------------------ */

export interface CategorySectionData {
  category: Category;
  posts: Post[];
}

const Empty: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const { language } = useLanguage();
  return (
    <p
      className={`py-10 text-center text-sm rounded-sm border border-dashed ${
        dark ? 'border-emerald-700/60 text-emerald-100/70' : 'border-stone-300 text-stone-500 bg-white/60'
      }`}
    >
      {TX[language].empty}
    </p>
  );
};

/* Design 1 — dark emerald band, image cards with the title laid over the photo */
const OverlayCard: React.FC<{ post: Post; tall?: boolean }> = ({ post, tall }) => {
  const v = usePostView(post);
  if (!v) return null;
  return (
    <article data-reveal className={`group relative overflow-hidden rounded-sm bg-emerald-900 card-lift ${tall ? 'aspect-4/5 md:aspect-auto md:min-h-[26rem]' : 'aspect-4/5 sm:aspect-square'}`}>
      <CoverImage
        src={v.image}
        alt={v.title}
        referrerPolicy="no-referrer"
        width={800}
        height={1000}
        decoding="async"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700 ease-out"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 space-y-2">
        <TimeAgo date={v.published} lang={v.ui} className="inline-block text-[12.5px] font-semibold text-amber-300 tracking-wide" />
        <h3 lang={v.lang} dir={v.dir} className="font-editorial text-lg sm:text-xl font-bold text-white leading-snug line-clamp-3">
          <Link href={v.href} className="after:absolute after:inset-0 focus:outline-none focus-visible:underline">
            {v.title}
          </Link>
        </h3>
        <p lang={v.lang} dir={v.dir} className="text-xs text-emerald-50/80 line-clamp-2 leading-relaxed">
          {v.excerpt}
        </p>
      </div>
    </article>
  );
};

const NightSection: React.FC<CategorySectionData & { href: string }> = ({ category, posts, href }) => {
  const { language } = useLanguage();
  const { name, description } = catLabel(category, language);
  const arName = category.translations?.ar?.name;
  return (
    <section className="relative bg-emerald-950 text-white py-14 sm:py-16 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, #fcd34d 0 1px, transparent 1px 22px), repeating-linear-gradient(-45deg, #fcd34d 0 1px, transparent 1px 22px)',
        }}
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          {arName && language !== 'ar' && (
            <span lang="ar" dir="rtl" style={{ textAlign: 'center' }} className="block font-arabic text-amber-300 text-2xl">
              {arName}
            </span>
          )}
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold">{name}</h2>
          {description && <p className="text-sm text-emerald-100/75 leading-relaxed">{description}</p>}
          <div className="flex items-center justify-center gap-3 pt-1" aria-hidden="true">
            <span className="h-px w-12 bg-amber-400/50" />
            <span className="text-amber-300 text-sm">۞</span>
            <span className="h-px w-12 bg-amber-400/50" />
          </div>
        </div>
        {posts.length ? (
          <div
            className={`grid grid-cols-1 gap-5 stagger mx-auto ${
              posts.length === 1 ? 'max-w-md' : posts.length === 2 ? 'sm:grid-cols-2 max-w-4xl' : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {posts.map((p) => (
              <OverlayCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <Empty dark />
        )}
        <div className="text-center">
          <Link
            href={href}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-amber-400/60 text-amber-200 text-xs font-semibold hover:bg-amber-400 hover:text-emerald-950 transition-colors"
          >
            {TX[language].viewAll} — {name}
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
};

/* Design 2 — light magazine layout: one lead story + compact side stories */
const LeadCard: React.FC<{ post: Post; wide?: boolean }> = ({ post, wide }) => {
  const v = usePostView(post);
  const { language } = useLanguage();
  if (!v) return null;
  return (
    <article
      data-reveal
      className={`group relative flex flex-col bg-white border border-stone-200/90 rounded-sm overflow-hidden shadow-xs card-lift ${wide ? 'md:flex-row' : ''}`}
    >
      <div className={`aspect-16/9 overflow-hidden bg-stone-100 ${wide ? 'md:w-[42%] md:aspect-auto md:h-64 lg:h-60 shrink-0' : ''}`}>
        <CoverImage
          src={v.image}
          alt={v.title}
          referrerPolicy="no-referrer"
          width={1200}
          height={675}
          decoding="async"
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
        />
      </div>
      <div className={`p-5 sm:p-7 space-y-3 flex-1 flex flex-col min-w-0 ${wide ? 'md:py-5 md:space-y-2.5' : ''}`}>
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> <TimeAgo date={v.published} lang={v.ui} />
          </span>
        </div>
        <h3 lang={v.lang} dir={v.dir} className={`font-editorial text-2xl sm:text-[1.7rem] font-bold text-stone-900 group-hover:text-emerald-900 transition-colors leading-tight ${wide ? 'line-clamp-2' : 'line-clamp-3'}`}>
          <Link href={v.href} className="after:absolute after:inset-0 focus:outline-none focus-visible:underline">
            {v.title}
          </Link>
        </h3>
        <p lang={v.lang} dir={v.dir} className={`text-[15px] text-stone-600 leading-relaxed ${wide ? 'line-clamp-5 md:line-clamp-4 lg:line-clamp-4' : 'line-clamp-3'}`}>
          {wide ? v.summary : v.excerpt}
        </p>
        <span className="mt-auto pt-2 text-xs font-semibold text-emerald-900 inline-flex items-center gap-1">
          {TX[language].readMore}
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
        </span>
      </div>
    </article>
  );
};

const SideCard: React.FC<{ post: Post }> = ({ post }) => {
  const v = usePostView(post);
  if (!v) return null;
  return (
    <article data-reveal className="group relative flex gap-4 bg-white border border-stone-200/90 rounded-sm p-3.5 shadow-xs hover:border-emerald-900/30 transition-colors">
      <div className="w-32 sm:w-40 aspect-4/3 shrink-0 overflow-hidden rounded-xs bg-stone-100">
        <CoverImage
          src={v.image}
          alt={v.title}
          referrerPolicy="no-referrer"
          width={400}
          height={300}
          decoding="async"
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
      </div>
      <div className="min-w-0 flex flex-col justify-center gap-1.5">
        <TimeAgo date={v.published} lang={v.ui} className="text-[12.5px] text-stone-500" />
        <h3 lang={v.lang} dir={v.dir} className="font-editorial text-base sm:text-lg font-bold text-stone-900 group-hover:text-emerald-900 transition-colors leading-snug line-clamp-2">
          <Link href={v.href} className="after:absolute after:inset-0 focus:outline-none focus-visible:underline">
            {v.title}
          </Link>
        </h3>
        <p lang={v.lang} dir={v.dir} className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
          {v.excerpt}
        </p>
      </div>
    </article>
  );
};

const MagazineSection: React.FC<CategorySectionData & { href: string }> = ({ category, posts, href }) => {
  const { language } = useLanguage();
  const { name, description } = catLabel(category, language);
  const [lead, ...rest] = posts;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
      <div className="flex items-end justify-between gap-4">
        <div className="border-s-4 border-amber-500 ps-4">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900">{name}</h2>
          {description && <p className="text-xs sm:text-sm text-stone-500 mt-0.5">{description}</p>}
        </div>
        <Link href={href} className="text-xs font-semibold text-emerald-900 hover:text-emerald-700 flex items-center gap-1 shrink-0">
          {TX[language].viewAll}
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
        </Link>
      </div>
      {lead ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={rest.length ? 'lg:col-span-7' : 'lg:col-span-12'}>
            <LeadCard post={lead} wide={!rest.length} />
          </div>
          {rest.length > 0 && (
            <div className="lg:col-span-5 flex flex-col gap-5 stagger">
              {rest.map((p) => (
                <SideCard key={p.id} post={p} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <Empty />
      )}
    </section>
  );
};

/* Design 3 — warm amber band, text-first numbered cards */
const NumberCard: React.FC<{ post: Post; index: number }> = ({ post, index }) => {
  const v = usePostView(post);
  const { language } = useLanguage();
  if (!v) return null;
  return (
    <article data-reveal className="group relative flex flex-col bg-white rounded-sm border-t-4 border-emerald-800 shadow-xs overflow-hidden card-lift">
      <div className="relative aspect-[2/1] overflow-hidden bg-stone-100">
        <CoverImage
          src={v.image}
          alt=""
          referrerPolicy="no-referrer"
          width={600}
          height={300}
          decoding="async"
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        <span className="absolute top-2.5 start-2.5 min-w-10 h-10 px-2 rounded-sm bg-white/90 backdrop-blur-sm text-emerald-900 font-editorial text-xl font-bold flex items-center justify-center shadow-sm">
          {localNum(index + 1, language).padStart(2, DIGITS[language][0])}
        </span>
      </div>
      <div className="flex flex-col flex-1 p-5">
      <h3 lang={v.lang} dir={v.dir} className="font-editorial text-lg font-bold text-stone-900 group-hover:text-emerald-900 transition-colors leading-snug line-clamp-2">
        <Link href={v.href} className="after:absolute after:inset-0 focus:outline-none focus-visible:underline">
          {v.title}
        </Link>
      </h3>
      <p lang={v.lang} dir={v.dir} className="mt-1.5 text-sm text-stone-600 leading-relaxed line-clamp-2">
        {v.excerpt}
      </p>
      <div className="mt-auto pt-4 flex items-center justify-between text-[12.5px] text-stone-500">
        <TimeAgo date={v.published} lang={v.ui} />
        <span className="font-semibold text-emerald-900 inline-flex items-center gap-1">
          {TX[language].readMore}
          <ArrowRight className="w-3 h-3 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
        </span>
      </div>
      </div>
    </article>
  );
};

const WarmSection: React.FC<CategorySectionData & { href: string }> = ({ category, posts, href }) => {
  const { language } = useLanguage();
  const { name, description } = catLabel(category, language);
  return (
    <section className="bg-amber-50/70 border-y border-amber-100 py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-3 lg:pt-2">
          <span className="inline-block w-10 h-1 rounded-full bg-emerald-800" aria-hidden="true" />
          <h2 className="font-editorial text-3xl font-bold text-stone-900 leading-tight">{name}</h2>
          {description && <p className="text-sm text-stone-600 leading-relaxed">{description}</p>}
          <Link
            href={href}
            className="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-sm bg-emerald-900 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors"
          >
            {TX[language].viewAll}
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
        <div className="lg:col-span-3">
          {posts.length ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 stagger">
              {posts.map((p, i) => (
                <NumberCard key={p.id} post={p} index={i} />
              ))}
            </div>
          ) : (
            <Empty />
          )}
        </div>
      </div>
    </section>
  );
};

const VARIANTS = [NightSection, MagazineSection, WarmSection];

/** The `index`-th pinned category, drawn in the `index`-th design (cycling if more are pinned). */
export const PinnedCategorySection: React.FC<CategorySectionData & { index: number }> = ({ index, ...data }) => {
  const lp = useLocalePath();
  const Variant = VARIANTS[index % VARIANTS.length];
  return <Variant {...data} href={lp(`/category/${data.category.slug}`)} />;
};
