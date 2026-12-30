'use client';

import React from 'react';
import { Languages, Loader2, AlertTriangle, Check, Sparkles } from 'lucide-react';
import type { Language } from '../../lib/translations';

/** What the article body currently shows. */
export interface ShownVersion {
  lang: Language;
  /** 'saved' = text written/approved by the author, 'machine' = live automatic translation */
  kind: 'saved' | 'machine';
  title: string;
  excerpt: string;
  content: string;
  reviewed?: boolean;
}

export const LANG_NAMES: Record<Language, string> = { bn: 'বাংলা', ar: 'العربية', en: 'English' };

const TEXT: Record<
  Language,
  {
    readIn: string;
    original: string;
    saved: string;
    auto: string;
    wait: string;
    note: (reviewed: boolean) => string;
    backToOriginal: string;
    error: string;
    suggest: (lang: string, orig: string) => string;
    suggestBtn: (lang: string) => string;
  }
> = {
  bn: {
    readIn: 'পড়ার ভাষা:',
    original: 'মূল',
    saved: 'লেখকের অনুবাদ',
    auto: 'স্বয়ংক্রিয় অনুবাদ',
    wait: 'অনুবাদ হচ্ছে…',
    note: (r) =>
      `এটি স্বয়ংক্রিয় অনুবাদ${r ? ' (AI যাচাইকৃত)' : ''}, তাই ভুল থাকতে পারে। আয়াত ও হাদীছ শরীফের আরবি পাঠ অপরিবর্তিত রাখা হয়েছে; গুরুত্বপূর্ণ বিষয়ে মূল লেখা দেখুন।`,
    backToOriginal: 'মূল লেখা দেখুন',
    error: 'অনুবাদ করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
    suggest: (l, o) => `এই প্রবন্ধটি ${o} ভাষায় লেখা। এক ক্লিকে ${l} ভাষায় পড়ুন।`,
    suggestBtn: (l) => `${l} ভাষায় অনুবাদ করুন`,
  },
  ar: {
    readIn: 'لغة القراءة:',
    original: 'الأصل',
    saved: 'ترجمة الكاتب',
    auto: 'ترجمة آلية',
    wait: 'جارٍ الترجمة…',
    note: (r) =>
      `هذه ترجمة آلية${r ? ' (بمراجعة الذكاء الاصطناعي)' : ''} وقد تحتوي على أخطاء. نصوص الآيات والأحاديث العربية بقيت كما هي؛ ارجع إلى الأصل في المسائل المهمة.`,
    backToOriginal: 'عرض النص الأصلي',
    error: 'تعذّرت الترجمة. تحقق من الاتصال وحاول مرة أخرى.',
    suggest: (l, o) => `هذا المقال مكتوب باللغة ${o}. اقرأه بالـ${l} بنقرة واحدة.`,
    suggestBtn: (l) => `ترجم إلى ${l}`,
  },
  en: {
    readIn: 'Read in:',
    original: 'original',
    saved: "author's version",
    auto: 'auto-translate',
    wait: 'Translating…',
    note: (r) =>
      `This is an automatic translation${r ? ' (AI-reviewed)' : ''} and may contain mistakes. Arabic text of verses and hadis is kept unchanged; check the original for important matters.`,
    backToOriginal: 'Show original',
    error: 'Translation failed. Check your connection and try again.',
    suggest: (l, o) => `This article was written in ${o}. Read it in ${l} with one click.`,
    suggestBtn: (l) => `Translate to ${l}`,
  },
};

interface Props {
  uiLang: Language;
  /** language the author originally published (shown by default) */
  originalLang: Language;
  /** languages that have a saved (human) version */
  savedLangs: Language[];
  shown: ShownVersion;
  busy: Language | null;
  error: string | null;
  onPick: (lang: Language) => void;
}

export const MachineTranslateBar: React.FC<Props> = ({ uiLang, originalLang, savedLangs, shown, busy, error, onPick }) => {
  const tx = TEXT[uiLang];
  const all: Language[] = ['bn', 'en', 'ar'];
  const suggestTranslation = !savedLangs.includes(uiLang) && shown.lang !== uiLang;

  return (
    <div className="space-y-2 text-xs" aria-live="polite">
      {suggestTranslation && (
        <div className="anim-fade-up flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-sm">
          <p className="flex items-start gap-2 text-emerald-950 text-sm">
            <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span>{tx.suggest(LANG_NAMES[uiLang], LANG_NAMES[originalLang])}</span>
          </p>
          <button
            type="button"
            onClick={() => onPick(uiLang)}
            disabled={busy !== null}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-md font-semibold shadow-xs transition-all active:scale-95 disabled:opacity-60"
          >
            {busy === uiLang ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Languages className="w-3.5 h-3.5" />}
            <span>{busy === uiLang ? tx.wait : tx.suggestBtn(LANG_NAMES[uiLang])}</span>
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 p-2.5 bg-white/70 border border-stone-200 rounded-sm" role="group" aria-label={tx.readIn}>
        <Languages className="w-4 h-4 text-emerald-900" aria-hidden="true" />
        <span className="text-stone-600 font-medium">{tx.readIn}</span>
        {all.map((l) => {
          const active = shown.lang === l;
          const saved = savedLangs.includes(l);
          const tag = l === originalLang ? tx.original : saved ? tx.saved : tx.auto;
          return (
            <button
              key={l}
              type="button"
              onClick={() => onPick(l)}
              disabled={busy !== null}
              aria-pressed={active}
              lang={l}
              className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border font-semibold transition-all active:scale-95 disabled:cursor-wait ${
                active
                  ? 'bg-emerald-950 text-white border-emerald-950 shadow-xs'
                  : 'bg-white text-emerald-950 border-emerald-900/25 hover:bg-emerald-50 hover:border-emerald-900/50'
              }`}
            >
              {busy === l ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : active ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : null}
              <span className={l === 'ar' ? 'font-arabic text-sm' : ''}>{LANG_NAMES[l]}</span>
              <span lang={uiLang} className={`text-[11.5px] font-normal ${active ? 'text-emerald-200' : 'text-stone-400'}`}>
                · {tag}
              </span>
            </button>
          );
        })}
        {busy && (
          <span className="flex items-center gap-1.5 text-stone-500" role="status">
            {tx.wait}
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="anim-fade-up p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xs">
          {error || tx.error}
        </p>
      )}
      {shown.kind === 'machine' && (
        <p className="anim-fade-up flex items-start gap-1.5 p-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xs">
          <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            {tx.note(Boolean(shown.reviewed))}{' '}
            <button type="button" onClick={() => onPick(originalLang)} className="underline font-semibold">
              {tx.backToOriginal}
            </button>
          </span>
        </p>
      )}
    </div>
  );
};

export const translateErrorText = (ui: Language) => TEXT[ui].error;
