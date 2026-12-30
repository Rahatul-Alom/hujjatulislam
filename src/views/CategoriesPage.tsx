'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLanguage, useLocalePath } from '../context/LanguageContext';
import { Category } from '../types/database';
import { CoverImage } from '../components/blog/CoverImage';

/** Category hub page: one crawlable link, cover image and description per topic. */
export const CategoriesPage: React.FC<{ categories: Category[] }> = ({ categories }) => {
  const { language, t } = useLanguage();
  const lp = useLocalePath();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      <nav aria-label="Breadcrumb" className="text-sm text-stone-500">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href={lp('/')} className="hover:text-emerald-900">
              {t.nav.home}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{t.nav.categories}</li>
        </ol>
      </nav>
      <header className="border-b border-stone-200 pb-8 space-y-2">
        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900">{t.nav.categories}</h1>
        <p className="text-stone-600 text-base max-w-2xl">{t.home.browseCategories}</p>
      </header>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger">
        {categories.map((cat) => {
          const trans = cat.translations?.[language] || cat.translations?.['en'] || cat.translations?.['bn'] || cat.translations?.['ar'];
          const name = trans?.name || cat.slug;
          return (
            <li key={cat.id}>
              <Link
                href={lp(`/category/${cat.slug}`)}
                className="group flex flex-col h-full overflow-hidden bg-white border border-stone-200 rounded-2xl hover:border-emerald-800/40 shadow-xs card-lift"
              >
                <div className="relative aspect-16/9 overflow-hidden bg-emerald-900">
                  <CoverImage
                    src={cat.image_url}
                    alt={name}
                    referrerPolicy="no-referrer"
                    width={800}
                    height={450}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>
                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  <h2 className="font-editorial text-xl font-bold text-stone-900 group-hover:text-emerald-900">{name}</h2>
                  {trans?.description && <p className="mt-2 text-[15px] text-stone-600 leading-relaxed line-clamp-3">{trans.description}</p>}
                  <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-900">
                    <ArrowRight className="w-4 h-4 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
