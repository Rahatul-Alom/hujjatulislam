'use client';

import Link from 'next/link';
import React from 'react';
import { postRef, postUrlPath } from '../../lib/slug';
import { Post } from '../../types/database';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';
import { Clock, Eye, Heart } from 'lucide-react';
import { CoverImage } from './CoverImage';
import { TimeAgo } from './TimeAgo';

interface PostCardProps {
  post: Post;
  featured?: boolean;
  /** true for the first image above the fold: loaded eagerly with high priority (better LCP) */
  priority?: boolean;
}

const LANG_BADGE = { bn: 'বাংলা', en: 'English', ar: 'العربية' } as const;

export const PostCard: React.FC<PostCardProps> = ({ post, featured = false, priority = false }) => {
  const { language } = useLanguage();
  const lp = useLocalePath();
  const href = lp(`/post/${postUrlPath(postRef(post))}`);

  // The reader's language when the post has it, otherwise the language it was written in
  const textLang = (post.translations?.[language] ? language : (['bn', 'en', 'ar'] as const).find((l) => post.translations?.[l])) as
    | 'bn'
    | 'en'
    | 'ar'
    | undefined;
  const translation = textLang ? post.translations?.[textLang] : undefined;

  if (!translation || !textLang) return null;
  const textDir = textLang === 'ar' ? 'rtl' : 'ltr';
  const otherLang = textLang !== language;
  const langBadge = otherLang ? (
    <span
      title={language === 'bn' ? 'অনুবাদ করে পড়া যাবে' : language === 'ar' ? 'يمكن قراءته مترجمًا' : 'Can be read translated'}
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-amber-50 border border-amber-200 text-amber-800 text-[11.5px] font-semibold"
    >
      {LANG_BADGE[textLang]}
    </span>
  ) : null;


  if (featured) {
    return (
      <article className="group relative h-full flex flex-col bg-white border border-stone-200/90 rounded-sm overflow-hidden hover:border-stone-300 card-lift shadow-xs anim-fade-up">
        {/* Full-width cover image */}
        <div className="aspect-16/9 overflow-hidden bg-stone-100">
          <CoverImage
            src={post.featured_image}
            alt={translation.title}
            referrerPolicy="no-referrer"
            width={1600}
            height={900}
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700 ease-out"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
          />
        </div>

        <div className="flex-1 p-6 sm:p-8 space-y-3">
          {/* category · time ago · views */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500 font-sans tracking-wide">
            <span className="text-emerald-900 font-semibold uppercase tracking-wider">{post.category?.name || 'General'}</span>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <TimeAgo date={post.published_at} lang={language} />
            <span aria-hidden="true" className="text-stone-300">·</span>
            <span className="flex items-center gap-1 tabular-nums">
              <Eye className="w-3.5 h-3.5 text-stone-400" />
              <span>{post.view_count}</span>
            </span>
            {langBadge}
          </div>

          {/* Title */}
          <h2 lang={textLang} dir={textDir} className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-bold text-stone-900 group-hover:text-emerald-900 transition-colors leading-tight balance">
            <Link href={href} className="after:absolute after:inset-0 focus:outline-none focus-visible:underline">
              {translation.title}
            </Link>
          </h2>

          {/* Excerpt */}
          <p lang={textLang} dir={textDir} className="text-stone-600 text-sm sm:text-base leading-relaxed line-clamp-3 font-sans">
            {translation.excerpt}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article
      data-reveal
      className="group relative flex flex-col justify-between bg-white border border-stone-200/90 rounded-sm overflow-hidden hover:border-emerald-900/30 card-lift shadow-xs"
    >
      <div>
        {/* Card Image */}
        <div className="aspect-16/10 overflow-hidden bg-stone-100">
          <CoverImage
            src={post.featured_image}
            alt={translation.title}
            referrerPolicy="no-referrer"
            width={1200}
            height={750}
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
          />
        </div>

        {/* Content Box */}
        <div className="p-5 sm:p-6 space-y-2.5">
          {/* Quiet Unboxed Metadata */}
          <div className="flex items-center gap-2 text-xs text-stone-500 font-sans">
            <span className="text-emerald-900 font-medium">
              {post.category?.name || 'General'}
            </span>
            {langBadge && <span className="ms-auto">{langBadge}</span>}
          </div>

          {/* Title */}
          <h3 lang={textLang} dir={textDir} className="font-editorial text-lg sm:text-xl font-bold text-stone-900 group-hover:text-emerald-900 transition-colors line-clamp-2 leading-snug">
            <Link href={href} className="after:absolute after:inset-0 focus:outline-none focus-visible:underline">
              {translation.title}
            </Link>
          </h3>

          {/* Excerpt */}
          <p lang={textLang} dir={textDir} className="text-xs sm:text-sm text-stone-600 line-clamp-2 leading-relaxed">
            {translation.excerpt}
          </p>
        </div>
      </div>

      {/* Card Footer with Read Time & Stats */}
      <div className="px-5 sm:px-6 py-3.5 bg-stone-50/60 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-stone-400" />
          <TimeAgo date={post.published_at} lang={language} />
        </span>
        <div className="flex items-center gap-3 tabular-nums">
          <span className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-stone-400" />
            <span>{post.view_count}</span>
          </span>
          <span className="flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-stone-400" />
            <span>{post.like_count}</span>
          </span>
        </div>
      </div>
    </article>
  );
};
