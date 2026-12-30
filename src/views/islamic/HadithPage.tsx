'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Shuffle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ToolHeader } from '../../components/islamic/ToolHeader';
import { api } from '../../lib/api';
import { inLang, pickTodayHadis, type HadisItem, type HadisToday } from '../../lib/hadisLibrary';
import { HADITH_TITLE } from '../../lib/islamic/tools';
import type { Language } from '../../lib/translations';

const TX: Record<Language, { subtitle: string; today: string; all: string; random: string; copy: string; copied: string; narrator: string }> = {
  bn: {
    subtitle: 'সহিহ বুখারি, সহিহ মুসলিম ও অন্যান্য নির্ভরযোগ্য গ্রন্থ থেকে নির্বাচিত হাদীছ শরীফ — আরবি মূলপাঠ, অনুবাদ ও সূত্রসহ।',
    today: 'আজকের হাদীছ শরীফ',
    all: 'সব বিষয়',
    random: 'যেকোনো একটি',
    copy: 'কপি',
    copied: 'কপি হয়েছে',
    narrator: 'বর্ণনাকারী',
  },
  ar: {
    subtitle: 'أحاديث مختارة من الصحيحين وغيرهما من المصادر المعتمدة، بنصها العربي ومصدرها.',
    today: 'حديث اليوم',
    all: 'كل الموضوعات',
    random: 'حديث عشوائي',
    copy: 'نسخ',
    copied: 'تم النسخ',
    narrator: 'الراوي',
  },
  en: {
    subtitle: 'Selected hadis from Sahih al-Bukhari, Sahih Muslim and other reliable collections — Arabic text, translation and reference.',
    today: 'Hadis of the day',
    all: 'All topics',
    random: 'Random',
    copy: 'Copy',
    copied: 'Copied',
    narrator: 'Narrated by',
  },
};

const HadithCard: React.FC<{ h: HadisItem; lang: Language; featured?: boolean; label?: string }> = ({ h, lang, featured, label }) => {
  const tx = TX[lang];
  const body = inLang(h.text, lang);
  const showBody = !!body.value && !(lang === 'ar' && h.arabic);
  const narrator = inLang(h.narrator, body.lang).value;
  const source = inLang(h.source, body.lang).value;
  const cite = [narrator, source].filter(Boolean).join(' · ');
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText([h.arabic, showBody ? body.value : '', cite ? `— ${cite}` : ''].filter(Boolean).join('\n\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };
  return (
    <article
      data-reveal={featured ? undefined : ''}
      className={`rounded-lg border p-5 sm:p-7 ${
        featured ? 'bg-gradient-to-br from-emerald-900 to-emerald-950 text-stone-100 border-emerald-900 shadow-lg anim-zoom-in' : 'bg-white border-stone-200 card-lift'
      }`}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <span className={`text-[12.5px] uppercase tracking-wider font-semibold ${featured ? 'text-amber-300' : 'text-amber-700'}`}>
          {label ?? inLang(h.topic, lang).value}
        </span>
        <button
          onClick={copy}
          className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded border transition-colors ${
            featured ? 'border-white/15 hover:bg-white/10' : 'border-stone-200 text-stone-600 hover:text-emerald-800 hover:border-emerald-700'
          }`}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? tx.copied : tx.copy}
        </button>
      </div>
      {h.arabic && (
        <p dir="rtl" lang="ar" className={`font-arabic text-right leading-[2.1] ${featured ? 'text-2xl sm:text-3xl text-amber-50' : 'text-xl sm:text-2xl text-emerald-950'}`}>
          {h.arabic}
        </p>
      )}
      {showBody && (
        <p lang={body.lang} dir="auto" className={`mt-4 leading-relaxed ${featured ? 'text-lg text-emerald-50' : 'text-stone-800'}`}>“{body.value}”</p>
      )}
      <p className={`mt-4 text-xs ${featured ? 'text-emerald-100/70' : 'text-stone-500'}`}>
        {narrator ? `${tx.narrator}: ${narrator}` : ''}{narrator && source ? ' · ' : ''}{source}
      </p>
    </article>
  );
};

export const HadithPage: React.FC<{ initial: HadisItem[]; today: HadisToday }> = ({ initial, today: initialToday }) => {
  const { language: lang } = useLanguage();
  const tx = TX[lang];
  const [all, setAll] = useState<HadisItem[]>(initial);
  const [daily, setDaily] = useState<HadisItem | null>(null);
  const [topic, setTopic] = useState<string>('all');

  // fresh list (the page is cached) and today's pick, which depends on the reader's own date
  useEffect(() => {
    setDaily(pickTodayHadis(initial, initialToday));
    let alive = true;
    Promise.all([api.getHadiths(), api.getHadisToday()])
      .then(([l, t]) => {
        if (!alive) return;
        setAll(l.items);
        setDaily(pickTodayHadis(l.items, t));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [initial, initialToday]);

  const shown = useMemo(() => all.filter((h) => h.is_published), [all]);
  const topicOf = (h: HadisItem) => inLang(h.topic, lang).value;
  const topics = useMemo(() => Array.from(new Set(shown.map((h) => inLang(h.topic, lang).value).filter(Boolean))), [shown, lang]);
  const list = shown.filter((h) => topic === 'all' || topicOf(h) === topic);

  const random = () => {
    const pool = shown.filter((h) => h.id !== daily?.id);
    if (pool.length) setDaily(pool[Math.floor(Math.random() * pool.length)]);
  };

  return (
    <div>
      <ToolHeader glyph="ح" title={HADITH_TITLE[lang]} subtitle={tx.subtitle} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="space-y-3">
          {daily ? <HadithCard key={daily.id} h={daily} lang={lang} featured label={tx.today} /> : <div className="h-56 rounded-lg bg-stone-100 animate-pulse" />}
          <div className="flex justify-end">
            <button onClick={random} className="inline-flex items-center gap-1.5 text-sm text-emerald-800 hover:text-emerald-950">
              <Shuffle className="w-4 h-4" />
              {tx.random}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', ...topics].map((tp) => (
            <button
              key={tp}
              onClick={() => setTopic(tp)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                topic === tp ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-white text-stone-700 border-stone-200 hover:border-emerald-700'
              }`}
            >
              {tp === 'all' ? tx.all : tp}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {list.map((h) => (
            <HadithCard key={`${topic}-${h.id}`} h={h} lang={lang} />
          ))}
        </div>
      </div>
    </div>
  );
};
