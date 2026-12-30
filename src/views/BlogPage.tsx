'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage, useLocalePath } from '../context/LanguageContext';
import { Post, Category } from '../types/database';
import { PostCard } from '../components/blog/PostCard';
import { CoverImage } from '../components/blog/CoverImage';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';

interface BlogPageProps {
  posts: Post[];
  categories: Category[];
  total: number;
  page: number;
  pageSize: number;
  /** language-independent base path of this list: "/blog" or "/category/<slug>" */
  basePath: string;
  activeCategory?: Category | null;
}

const pageHref = (basePath: string, page: number) => (page <= 1 ? basePath : `${basePath}/page/${page}`);

export const BlogPage: React.FC<BlogPageProps> = ({ posts, categories, total, page, pageSize, basePath, activeCategory }) => {
  const { language, t } = useLanguage();
  const lp = useLocalePath();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const activeTrans = activeCategory ? activeCategory.translations?.[language] || activeCategory.translations?.['en'] || activeCategory.translations?.['bn'] || activeCategory.translations?.['ar'] : null;

  const chip = (active: boolean) =>
    `px-3.5 py-1.5 rounded-sm transition-colors whitespace-nowrap ${
      active ? 'bg-emerald-950 text-white font-medium' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-stone-500">
        <ol className="flex items-center gap-1.5 flex-wrap">
          <li><Link href={lp('/')} className="hover:text-emerald-900">{t.nav.home}</Link></li>
          <li aria-hidden="true">/</li>
          <li>
            {activeCategory ? (
              <Link href={lp('/blog')} className="hover:text-emerald-900">{t.nav.articles}</Link>
            ) : (
              <span aria-current="page">{t.nav.articles}</span>
            )}
          </li>
          {activeCategory && (
            <>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{activeTrans?.name || activeCategory.slug}</li>
            </>
          )}
        </ol>
      </nav>

      {/* Editorial Header — a category shows its cover image */}
      {activeCategory?.image_url ? (
        <header className="relative overflow-hidden rounded-3xl bg-emerald-950 text-white min-h-[12rem] sm:min-h-[15rem] flex items-end">
          <CoverImage
            src={activeCategory.image_url}
            alt=""
            referrerPolicy="no-referrer"
            width={1600}
            height={600}
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-transparent" />
          <div className="relative p-6 sm:p-10 space-y-2">
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold">{activeTrans?.name || activeCategory.slug}</h1>
            {activeTrans?.description && <p className="text-emerald-50/85 text-base max-w-2xl">{activeTrans.description}</p>}
          </div>
        </header>
      ) : (
        <header className="border-b border-stone-200 pb-8 space-y-2">
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900">
            {activeCategory ? activeTrans?.name || activeCategory.slug : t.nav.articles}
          </h1>
          <p className="text-stone-600 text-base max-w-2xl">
            {activeCategory ? activeTrans?.description || '' : t.footer.description}
          </p>
        </header>
      )}

      {/* Category filter = real links (crawlable, shareable) */}
      <nav aria-label={t.nav.categories} className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar text-xs">
        <Link href={lp('/blog')} className={chip(!activeCategory)} aria-current={!activeCategory ? 'page' : undefined}>
          {t.search.allCategories}
        </Link>
        {categories.map((c) => {
          const trans = c.translations?.[language] || c.translations?.['en'] || c.translations?.['bn'] || c.translations?.['ar'];
          const selected = activeCategory?.slug === c.slug;
          return (
            <Link key={c.id} href={lp(`/category/${c.slug}`)} className={chip(selected)} aria-current={selected ? 'page' : undefined}>
              {trans?.name || c.slug}
            </Link>
          );
        })}
      </nav>

      {posts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, idx) => (
              <PostCard key={post.id} post={post} priority={idx < 3} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-center gap-2 pt-4 text-xs">
              {page > 1 && (
                <Link href={lp(pageHref(basePath, page - 1))} rel="prev" className="px-3 py-2 bg-white border border-stone-200 rounded-sm hover:bg-stone-50 flex items-center gap-1">
                  <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 2)
                .map((n, idx, arr) => (
                  <React.Fragment key={n}>
                    {idx > 0 && n - arr[idx - 1] > 1 && <span className="text-stone-400">…</span>}
                    <Link
                      href={lp(pageHref(basePath, n))}
                      aria-current={n === page ? 'page' : undefined}
                      className={`px-3 py-2 rounded-sm border ${n === page ? 'bg-emerald-950 text-white border-emerald-950 font-semibold' : 'bg-white border-stone-200 hover:bg-stone-50'}`}
                    >
                      {n}
                    </Link>
                  </React.Fragment>
                ))}
              {page < totalPages && (
                <Link href={lp(pageHref(basePath, page + 1))} rel="next" className="px-3 py-2 bg-white border border-stone-200 rounded-sm hover:bg-stone-50 flex items-center gap-1">
                  <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="py-16 sm:py-24 px-6 text-center max-w-xl mx-auto bg-stone-50/70 border border-stone-200/90 rounded-sm space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50/80 border border-emerald-900/20 text-emerald-900 flex items-center justify-center">
            <BookOpen className="w-8 h-8 text-emerald-950 stroke-[1.5]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-editorial text-2xl font-bold text-stone-900">
              {language === 'bn' ? 'এই বিভাগে কোন পোস্ট নেই' : t.common.noPostsInCategory}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
              {language === 'bn'
                ? 'এই বিভাগে এখনও কোনো প্রবন্ধ প্রকাশিত হয়নি। ইনশাআল্লাহ শীঘ্রই নতুন প্রবন্ধ যুক্ত করা হবে।'
                : t.common.noPostsDesc}
            </p>
          </div>
          {activeCategory && (
            <Link href={lp('/blog')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-950 hover:bg-emerald-900 text-white rounded-xs text-xs font-medium">
              {language === 'bn' ? 'সকল বিভাগ দেখুন' : t.common.allCategoriesBtn}
            </Link>
          )}
        </div>
      )}
    </div>
  );
};
