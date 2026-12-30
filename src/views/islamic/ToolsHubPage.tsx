'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';
import { TOOLS } from '../../lib/islamic/tools';
import { hijriLong } from '../../lib/islamic/hijri';
import type { Language } from '../../lib/translations';

const TX: Record<Language, { kicker: string; subtitle: string; open: string }> = {
  bn: {
    kicker: 'দৈনন্দিন ইবাদতের সঙ্গী',
    subtitle: 'নামাজের সময়, দোয়া, তাসবিহ, যাকাত হিসাব ও আরও অনেক কিছু — সব এক জায়গায়, বিজ্ঞাপনমুক্ত ও বিনামূল্যে।',
    open: 'খুলুন',
  },
  ar: {
    kicker: 'رفيقك في العبادة اليومية',
    subtitle: 'مواقيت الصلاة والأذكار والمسبحة وحاسبة الزكاة وغيرها — في مكان واحد ومجانًا.',
    open: 'افتح',
  },
  en: {
    kicker: 'Companions for daily worship',
    subtitle: 'Prayer times, duas, tasbih, zakat and more — all in one place, free and ad-free.',
    open: 'Open',
  },
};

export const ToolsHubPage: React.FC = () => {
  const { language: lang, t } = useLanguage();
  const lp = useLocalePath();
  const tx = TX[lang];
  const [hijri, setHijri] = useState('');
  useEffect(() => setHijri(hijriLong(new Date(), lang)), [lang]);

  return (
    <div>
      <section className="relative overflow-hidden bg-emerald-950 text-stone-100">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #fcd34d 0 1px, transparent 1px 22px), repeating-linear-gradient(-45deg, #fcd34d 0 1px, transparent 1px 22px)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center anim-fade-up">
          <p className="text-[12.5px] uppercase tracking-[0.25em] text-amber-300 font-semibold mb-3">{tx.kicker}</p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold">{t.nav.tools}</h1>
          <p className="mt-4 text-emerald-100/80 max-w-2xl mx-auto leading-relaxed">{tx.subtitle}</p>
          {hijri && <p className="mt-6 inline-block text-sm bg-white/5 border border-white/10 rounded px-3 py-1.5 anim-fade-in">{hijri}</p>}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 stagger">
          {TOOLS.map((tool) => (
            <Link
              key={tool.key}
              href={lp(tool.path)}
              className="group bg-white border border-stone-200 rounded-lg p-6 card-lift hover:border-emerald-700/40 flex flex-col anim-fade-up"
            >
              <div className="w-12 h-12 rounded-md bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center justify-center font-arabic text-2xl mb-4 group-hover:bg-emerald-800 group-hover:text-amber-200 transition-colors">
                {tool.glyph}
              </div>
              <h2 className="font-editorial text-xl font-bold text-stone-900">{tool.title(t, lang)}</h2>
              <p className="text-sm text-stone-600 mt-2 leading-relaxed flex-1">{tool.desc[lang]}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-800">
                {tx.open}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
