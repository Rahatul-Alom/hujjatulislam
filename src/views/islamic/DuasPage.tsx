'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ToolHeader } from '../../components/islamic/ToolHeader';
import { DUAS, DUA_GROUPS, type DuaGroup } from '../../lib/islamic/duas';
import { localDigits } from '../../lib/islamic/hijri';
import type { Language } from '../../lib/translations';

const TX: Record<Language, { title: string; subtitle: string; all: string; search: string; times: string; copy: string; copied: string; empty: string; translit: string }> = {
  bn: {
    title: 'দোয়া ও যিকির',
    subtitle: 'কুরআন ও সহিহ হাদীছ শরীফ থেকে সংকলিত সকাল-সন্ধ্যার যিকির ও প্রতিদিনের দোয়া — আরবি, উচ্চারণ, অর্থ ও সূত্রসহ।',
    all: 'সব',
    search: 'দোয়া খুঁজুন…',
    times: 'বার',
    copy: 'কপি',
    copied: 'কপি হয়েছে',
    empty: 'কোনো দোয়া পাওয়া যায়নি।',
    translit: 'উচ্চারণ',
  },
  ar: {
    title: 'الأدعية والأذكار',
    subtitle: 'أذكار الصباح والمساء وأدعية اليوم والليلة من القرآن الكريم والسنة الصحيحة مع المصدر.',
    all: 'الكل',
    search: 'ابحث عن دعاء…',
    times: 'مرات',
    copy: 'نسخ',
    copied: 'تم النسخ',
    empty: 'لا توجد نتائج.',
    translit: 'النطق',
  },
  en: {
    title: 'Duas & Adhkar',
    subtitle: 'Morning and evening remembrance and everyday supplications from the Quran and authentic Sunnah — with transliteration, meaning and source.',
    all: 'All',
    search: 'Search duas…',
    times: 'times',
    copy: 'Copy',
    copied: 'Copied',
    empty: 'No duas found.',
    translit: 'Transliteration',
  },
};

export const DuasPage: React.FC = () => {
  const { language: lang } = useLanguage();
  const tx = TX[lang];
  const [group, setGroup] = useState<DuaGroup | 'all'>('all');
  const [q, setQ] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  const meaningLang: 'bn' | 'en' = lang === 'bn' ? 'bn' : 'en';

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return DUAS.filter((d) => (group === 'all' || d.group === group)).filter((d) => {
      if (!needle) return true;
      return [d.title.bn, d.title.ar, d.title.en, d.translit, d.meaning.bn, d.meaning.en, d.arabic, d.source]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [group, q]);

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 1500);
    } catch {
      /* clipboard blocked — ignore */
    }
  };

  const groups: (DuaGroup | 'all')[] = ['all', 'morning', 'daily', 'quran'];

  return (
    <div>
      <ToolHeader glyph="د" title={tx.title} subtitle={tx.subtitle} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist">
            {groups.map((g) => (
              <button
                key={g}
                role="tab"
                aria-selected={group === g}
                onClick={() => setGroup(g)}
                className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${
                  group === g
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-emerald-700 hover:text-emerald-800'
                }`}
              >
                {g === 'all' ? tx.all : DUA_GROUPS[g][lang]}
              </button>
            ))}
          </div>
          <label className="relative block sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tx.search}
              className="w-full ps-9 pe-3 py-2 rounded-md border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:border-emerald-700"
            />
          </label>
        </div>

        {list.length === 0 && <p className="text-center text-stone-500 py-16">{tx.empty}</p>}

        <div className="space-y-4 stagger" key={`${group}-${q}`}>
          {list.map((d) => (
            <article key={d.id} className="bg-white border border-stone-200 rounded-lg p-5 sm:p-6 shadow-sm card-lift anim-fade-up">
              <header className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <p className="text-[12.5px] uppercase tracking-wider text-amber-700 font-semibold">{DUA_GROUPS[d.group][lang]}</p>
                  <h2 className="font-editorial text-lg sm:text-xl font-bold text-stone-900">{d.title[lang]}</h2>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {d.repeat && d.repeat > 1 && (
                    <span className="text-xs px-2 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-100">
                      {localDigits(d.repeat, lang)} {tx.times}
                    </span>
                  )}
                  <button
                    onClick={() => copy(d.id, `${d.arabic}\n\n${d.translit}\n\n${d.meaning[meaningLang]}\n— ${d.source}`)}
                    className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border border-stone-200 text-stone-600 hover:text-emerald-800 hover:border-emerald-700 transition-colors"
                    aria-label={tx.copy}
                  >
                    {copied === d.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{copied === d.id ? tx.copied : tx.copy}</span>
                  </button>
                </div>
              </header>
              <p dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-[1.7rem] leading-[2.2] text-emerald-950 text-right mb-4">
                {d.arabic}
              </p>
              {lang !== 'ar' && (
                <p className="text-sm italic text-stone-500 mb-2">
                  <span className="sr-only">{tx.translit}: </span>
                  {d.translit}
                </p>
              )}
              {lang !== 'ar' && <p className="text-stone-800 leading-relaxed">{d.meaning[meaningLang]}</p>}
              <p className="mt-3 text-xs text-stone-500">— {d.source}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
