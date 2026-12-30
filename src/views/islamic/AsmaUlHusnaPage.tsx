'use client';

import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ToolHeader } from '../../components/islamic/ToolHeader';
import { NAMES_OF_ALLAH } from '../../lib/islamic/names';
import { localDigits } from '../../lib/islamic/hijri';
import type { Language } from '../../lib/translations';

const TX: Record<Language, { title: string; subtitle: string; search: string; empty: string; hadith: string; close: string }> = {
  bn: {
    title: 'আসমাউল হুসনা',
    subtitle: 'আল্লাহ তাআলার ৯৯টি সুন্দর নাম। যেকোনো নামে ট্যাপ করে বড় করে দেখুন।',
    search: 'নাম বা অর্থ খুঁজুন…',
    empty: 'কিছু পাওয়া যায়নি।',
    hadith: 'রাসূলুল্লাহ ﷺ বলেছেন: “আল্লাহর ৯৯টি নাম আছে; যে ব্যক্তি এগুলো সংরক্ষণ করবে, সে জান্নাতে প্রবেশ করবে।” — সহিহ বুখারি ২৭৩৬, সহিহ মুসলিম ২৬৭৭',
    close: 'বন্ধ করুন',
  },
  ar: {
    title: 'أسماء الله الحسنى',
    subtitle: 'تسعة وتسعون اسمًا لله تعالى. اضغط على أي اسم لعرضه مكبّرًا.',
    search: 'ابحث عن اسم…',
    empty: 'لا توجد نتائج.',
    hadith: 'قال رسول الله ﷺ: «إنَّ لله تسعةً وتسعين اسمًا، مائةً إلا واحدًا، من أحصاها دخل الجنة». — صحيح البخاري ٢٧٣٦، صحيح مسلم ٢٦٧٧',
    close: 'إغلاق',
  },
  en: {
    title: 'Asma ul-Husna',
    subtitle: 'The 99 Beautiful Names of Allah. Tap any name to view it larger.',
    search: 'Search name or meaning…',
    empty: 'Nothing found.',
    hadith: 'The Prophet ﷺ said: "Allah has ninety-nine names, one hundred less one; whoever preserves them will enter Paradise." — Sahih al-Bukhari 2736, Sahih Muslim 2677',
    close: 'Close',
  },
};

export const AsmaUlHusnaPage: React.FC = () => {
  const { language: lang } = useLanguage();
  const tx = TX[lang];
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<number | null>(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return NAMES_OF_ALLAH.map((n, i) => ({ n, i })).filter(({ n }) => !needle || n.join(' ').toLowerCase().includes(needle));
  }, [q]);

  const meaning = (n: [string, string, string, string]) => (lang === 'bn' ? n[3] : n[2]);
  const active = open !== null ? NAMES_OF_ALLAH[open] : null;

  return (
    <div>
      <ToolHeader glyph="ا" title={tx.title} subtitle={tx.subtitle}>
        <p className="text-sm text-emerald-100/80 leading-relaxed max-w-3xl border-s-2 border-amber-300/60 ps-4">{tx.hadith}</p>
      </ToolHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <label className="relative block max-w-sm">
          <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tx.search}
            className="w-full ps-9 pe-3 py-2 rounded-md border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:border-emerald-700"
          />
        </label>

        {list.length === 0 && <p className="text-center text-stone-500 py-16">{tx.empty}</p>}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {list.map(({ n, i }) => (
            <button
              key={i}
              data-reveal
              onClick={() => setOpen(i)}
              className="group text-start bg-white border border-stone-200 rounded-lg p-4 card-lift hover:border-emerald-700/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12.5px] font-semibold text-amber-700 tabular-nums">{localDigits(i + 1, lang)}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 group-hover:bg-amber-400 transition-colors" />
              </div>
              <p dir="rtl" lang="ar" className="font-arabic text-3xl text-emerald-900 text-center leading-[1.8] my-2">
                {n[0]}
              </p>
              <p className="text-sm font-semibold text-stone-900 text-center">{n[1]}</p>
              {lang !== 'ar' && <p className="text-xs text-stone-500 text-center mt-1 leading-snug">{meaning(n)}</p>}
            </button>
          ))}
        </div>
      </div>

      {active && open !== null && (
        <div
          className="fixed inset-0 z-[80] bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-4 anim-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(null)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(null);
            if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : (o + (lang === 'ar' ? 98 : 1)) % 99));
            if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : (o + (lang === 'ar' ? 1 : 98)) % 99));
          }}
          tabIndex={-1}
          ref={(el) => el?.focus()}
        >
          <div
            className="relative bg-emerald-950 text-stone-100 rounded-xl w-full max-w-md p-8 text-center shadow-2xl anim-zoom-in border border-amber-300/20"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(null)}
              className="absolute top-3 end-3 p-1.5 rounded hover:bg-white/10"
              aria-label={tx.close}
            >
              <X className="w-5 h-5" />
            </button>
            <p className="text-amber-300 text-sm font-semibold mb-4">{localDigits(open + 1, lang)} / {localDigits(99, lang)}</p>
            <p dir="rtl" lang="ar" className="font-arabic text-6xl leading-[1.6] text-amber-100 mb-4 text-center">
              {active[0]}
            </p>
            <p className="text-xl font-editorial font-bold">{active[1]}</p>
            <p className="text-emerald-100/80 mt-2">{active[2]}</p>
            {lang === 'bn' && <p className="text-emerald-100/80 mt-1">{active[3]}</p>}
            <div className="flex justify-between mt-8 text-sm">
              <button
                className="px-3 py-1.5 rounded border border-white/15 hover:bg-white/10"
                onClick={() => setOpen((open + 98) % 99)}
              >
                ‹
              </button>
              <button
                className="px-3 py-1.5 rounded border border-white/15 hover:bg-white/10"
                onClick={() => setOpen((open + 1) % 99)}
              >
                ›
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
