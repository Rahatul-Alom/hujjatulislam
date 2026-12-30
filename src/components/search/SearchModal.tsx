'use client';

import { postRef } from '../../lib/slug';
import React, { useState, useEffect, useRef } from 'react';
import { TimeAgo } from '../blog/TimeAgo';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../lib/api';
import { Post, Category } from '../../types/database';
import { Search, X, Clock, ArrowRight } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPost: (slug: string) => void;
  /** text to start with (e.g. typed into the home page search box) */
  initialQuery?: string;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSelectPost, initialQuery = '' }) => {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialQuery) setQuery(initialQuery);
      setTimeout(() => inputRef.current?.focus(), 50);
      api.getCategories(language).then(setCategories);
    } else {
      setQuery('');
      setResults([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, language]);

  // 300ms Debounce search mechanism
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.search(query, language, selectedCategory || undefined);
        setResults(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, selectedCategory, language, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-stone-950/40 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white border border-stone-200 rounded-lg shadow-2xl overflow-hidden transition-all">
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-stone-200 bg-stone-50/50">
          <Search className="w-5 h-5 text-stone-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            className="w-full text-sm sm:text-base bg-transparent border-none focus:outline-none text-stone-900 placeholder-stone-400"
          />
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 rounded-md"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter categories tabs */}
        <div className="px-4 py-2 border-b border-stone-100 bg-stone-50/30 flex items-center gap-1.5 overflow-x-auto text-xs no-scrollbar">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-2.5 py-1 rounded-sm whitespace-nowrap transition-colors ${
              !selectedCategory ? 'bg-emerald-950 text-white font-medium' : 'text-stone-600 hover:bg-stone-200/50'
            }`}
          >
            {t.search.allCategories}
          </button>
          {categories.map((c) => {
            const catName = c.translations?.[language]?.name || c.translations?.['en']?.name || c.translations?.['bn']?.name || c.translations?.['ar']?.name || c.slug;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.slug)}
                className={`px-2.5 py-1 rounded-sm whitespace-nowrap transition-colors ${
                  selectedCategory === c.slug ? 'bg-emerald-950 text-white font-medium' : 'text-stone-600 hover:bg-stone-200/50'
                }`}
              >
                {catName}
              </button>
            );
          })}
        </div>

        {/* Search Results */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-2">
          {loading ? (
            <div className="py-8 text-center text-xs text-stone-500">
              {t.common.loading}
            </div>
          ) : results.length > 0 ? (
            results.map((post) => {
              const trans = post.translations?.[language] || post.translations?.['en'] || post.translations?.['bn'] || post.translations?.['ar'];
              if (!trans) return null;
              return (
                <div
                  key={post.id}
                  onClick={() => {
                    onSelectPost(postRef(post));
                    onClose();
                  }}
                  className="group p-3 rounded-md border border-stone-100 hover:border-emerald-200 hover:bg-emerald-50/20 cursor-pointer transition-all flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-[12.5px] text-emerald-900 font-semibold uppercase tracking-wider">
                      {post.category?.name || 'Article'}
                    </span>
                    <h4 className="text-sm font-semibold text-stone-900 group-hover:text-emerald-950 transition-colors">
                      {trans.title}
                    </h4>
                    <p className="text-xs text-stone-500 line-clamp-1">
                      {trans.excerpt}
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 text-[12.5px] text-stone-400">
                    <Clock className="w-3 h-3" />
                    <TimeAgo date={post.published_at} lang={language} />
                  </div>
                </div>
              );
            })
          ) : selectedCategory ? (
            <div className="py-8 text-center space-y-1">
              <p className="text-sm font-semibold text-stone-800">
                {language === 'bn' ? 'এই বিভাগে কোন পোস্ট নেই' : t.common.noPostsInCategory}
              </p>
              <p className="text-xs text-stone-400">
                {language === 'bn' ? 'এই বিভাগে এখনও কোনো প্রবন্ধ প্রকাশিত হয়নি।' : t.common.noPostsDesc}
              </p>
            </div>
          ) : query.trim() ? (
            <div className="py-8 text-center space-y-1">
              <p className="text-sm font-medium text-stone-700">{t.search.noResults}</p>
              <p className="text-xs text-stone-400">{t.search.tryDifferent}</p>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-stone-400">
              {t.search.placeholder}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
