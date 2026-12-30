'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage, useLocalePath } from '../context/LanguageContext';
import { Post } from '../types/database';
import type { Language } from '../lib/translations';
import { renderPostContent } from '../lib/postContent';
import { translateForReader } from '../lib/translateClient';
import { PostViewTracker } from '../components/blog/PostViewTracker';
import { MachineTranslateBar, ShownVersion, translateErrorText } from '../components/blog/MachineTranslateBar';
import { ReadingProgress } from '../components/blog/ReadingProgress';
import { LikeButton } from '../components/blog/LikeButton';
import { ShareButton } from '../components/blog/ShareButton';
import { CommentSection } from '../components/blog/CommentSection';
import { PostCard } from '../components/blog/PostCard';
import { Eye, Calendar, ArrowLeft, Clock } from 'lucide-react';
import { CoverImage } from '../components/blog/CoverImage';

interface PostDetailPageProps {
  post: Post;
  related: Post[];
  /** languages this post really exists in (saved by the author) */
  availableLangs: Language[];
  /** language of the saved text shown first (the reader's language when it exists, else the original) */
  contentLang: Language;
}

const dirOf = (l: Language): 'ltr' | 'rtl' => (l === 'ar' ? 'rtl' : 'ltr');
const cacheKey = (id: string | number, to: Language, from: Language) => `albayan_mt:${id}:${from}:${to}`;

export const PostDetailPage: React.FC<PostDetailPageProps> = ({ post, related, availableLangs, contentLang }) => {
  const { language, t } = useLanguage();
  const lp = useLocalePath();
  const original = post.translations?.[contentLang];

  const savedVersion = (l: Language): ShownVersion | null => {
    const tr = post.translations?.[l];
    return tr ? { lang: l, kind: 'saved', title: tr.title, excerpt: tr.excerpt, content: tr.content } : null;
  };

  const [shown, setShown] = useState<ShownVersion>(
    () => savedVersion(contentLang) ?? { lang: contentLang, kind: 'saved', title: '', excerpt: '', content: '' }
  );
  const [busy, setBusy] = useState<Language | null>(null);
  const [error, setError] = useState<string | null>(null);
  const machine = useRef<Partial<Record<Language, ShownVersion>>>({});
  const bodyRef = useRef<HTMLDivElement>(null);

  const formattedDate = post.published_at
    ? new Date(post.published_at).toLocaleDateString(
        language === 'bn' ? 'bn-BD' : language === 'ar' ? 'ar-EG' : 'en-US',
        { year: 'numeric', month: 'long', day: 'numeric' }
      )
    : '';

  const body = useMemo(() => renderPostContent(shown.content || ''), [shown.content]);

  // reader switched the site language: show the article in that language right away
  // (a saved version when there is one, otherwise the cached machine translation)
  const pickRef = useRef<((l: Language) => void) | null>(null);
  useEffect(() => {
    if (language !== contentLang) pickRef.current?.(language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  if (!original) return null;

  /** Switch the article to `lang`: a saved version instantly, otherwise a live machine translation. */
  const pick = async (lang: Language) => {
    setError(null);
    if (lang === shown.lang) return;
    const saved = savedVersion(lang);
    if (saved) return setShown(saved);
    if (machine.current[lang]) return setShown(machine.current[lang]!);

    // per-tab cache: re-opening the same article does not translate it again
    const key = cacheKey(post.id, lang, contentLang);
    try {
      const hit = sessionStorage.getItem(key);
      if (hit) {
        const v = JSON.parse(hit) as ShownVersion;
        machine.current[lang] = v;
        return setShown(v);
      }
    } catch {
      /* storage unavailable */
    }

    setBusy(lang);
    try {
      const r = await translateForReader(String(post.id), lang, contentLang);
      const v: ShownVersion = { lang, kind: 'machine', title: r.title, excerpt: r.excerpt, content: r.content, reviewed: r.reviewed };
      machine.current[lang] = v;
      try {
        sessionStorage.setItem(key, JSON.stringify(v));
      } catch {
        /* quota */
      }
      setShown(v);
      // keep the reader's place: bring the start of the article into view if they had scrolled past it
      const top = bodyRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) bodyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e: any) {
      console.warn('translation failed:', e?.message);
      setError(translateErrorText(language));
    } finally {
      setBusy(null);
    }
  };

  pickRef.current = pick;
  const shownDir = dirOf(shown.lang);
  const readingMin = post.translations?.[shown.lang]?.reading_time_min || original.reading_time_min;

  return (
    <article className="pb-24">
      <ReadingProgress />

      {/* Top Hairline Navigation Bar */}
      <div className="border-b border-stone-200 bg-white/50 py-3">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs text-stone-500">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href={lp('/blog')} className="flex items-center gap-1 hover:text-stone-900 transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  <span>{t.nav.articles}</span>
                </Link>
              </li>
              {post.category?.slug && (
                <>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link href={lp(`/category/${post.category.slug}`)} className="hover:text-stone-900 transition-colors">
                      {post.category.name}
                    </Link>
                  </li>
                </>
              )}
            </ol>
          </nav>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-stone-400" />
            {readingMin} {t.post.minRead}
          </span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-8">
        {/* Header Block (re-keyed per language so the switch animates) */}
        <header key={`h-${shown.lang}`} className="space-y-4 anim-fade-up">
          <span className="text-xs font-sans uppercase tracking-widest text-emerald-900 font-semibold">
            {post.category?.name || ''}
          </span>

          <h1
            data-no-autotranslate
            lang={shown.lang}
            dir={shownDir}
            className={`font-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 leading-tight balance ${
              shown.lang === 'ar' ? 'font-arabic leading-[1.6]' : ''
            }`}
          >
            {shown.title}
          </h1>

          {shown.excerpt && (
            <p
              data-no-autotranslate
              lang={shown.lang}
              dir={shownDir}
              className={`font-editorial text-lg sm:text-xl text-stone-600 italic leading-relaxed ${shown.lang === 'ar' ? 'font-arabic not-italic' : ''}`}
            >
              {shown.excerpt}
            </p>
          )}

          {/* Author & Publication Metadata */}
          <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-500">
            <div className="flex items-center gap-3">
              {post.author?.avatar_url ? (
                <img
                  src={post.author.avatar_url}
                  alt={post.author.full_name}
                  className="w-10 h-10 rounded-full object-cover border border-stone-300"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-stone-200 flex items-center justify-center font-bold text-stone-700">
                  {post.author?.full_name?.charAt(0) || 'A'}
                </div>
              )}
              <div>
                <p className="font-semibold text-stone-900 text-sm">{post.author?.full_name}</p>
                {post.author?.bio && <p className="text-[12.5px] text-stone-500">{post.author.bio}</p>}
              </div>
            </div>

            <div className="flex items-center gap-4 tabular-nums">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-stone-400" />
                <time dateTime={post.published_at || undefined}>{formattedDate}</time>
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-stone-400" />
                <span>{post.view_count}</span>
              </span>
            </div>
          </div>
        </header>

        {/* Language / translation switcher — right above the article so readers see it */}
        <MachineTranslateBar
          uiLang={language}
          originalLang={contentLang}
          savedLangs={availableLangs}
          shown={shown}
          busy={busy}
          error={error}
          onPick={pick}
        />

        {/* Featured Image */}
        {post.featured_image && (
          <div className="aspect-16/9 overflow-hidden rounded-xs border border-stone-200 shadow-xs bg-stone-100">
            <CoverImage
              src={post.featured_image}
              alt={original.title}
              referrerPolicy="no-referrer"
              width={1600}
              height={900}
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-cover anim-zoom-in"
            />
          </div>
        )}

        {/* Article Reading Body */}
        {/* the article has its own (cached, reviewed) translation below, so the page-wide auto-translate skips it */}
        <div ref={bodyRef} data-no-autotranslate className="pt-4 flex justify-center scroll-mt-24">
          <div
            key={`b-${shown.lang}-${shown.kind}`}
            className={`prose-reading anim-fade-in font-sans text-stone-800 text-base sm:text-lg leading-loose space-y-6 ${
              shown.lang === 'ar' ? 'font-arabic text-xl leading-[2.2]' : ''
            } ${busy ? 'opacity-50 transition-opacity' : ''}`}
            lang={shown.lang}
            dir={shownDir}
          >
            {body}
          </div>
        </div>

        <PostViewTracker postId={post.id} />

        {/* Interactive Utility Bar: Like & Share */}
        <div className="pt-8 pb-4 border-t border-b border-stone-200 flex items-center justify-between">
          <LikeButton postId={post.id} initialCount={post.like_count} />
          <ShareButton title={shown.title} />
        </div>

        {/* Comments Section */}
        <CommentSection postId={post.id} />

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="pt-12 border-t border-stone-200 space-y-6">
            <h2 className="font-editorial text-2xl font-bold text-stone-900">{t.post.relatedArticles}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {related.map((rp) => (
                <PostCard key={rp.id} post={rp} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
};
