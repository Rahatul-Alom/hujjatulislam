'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Vibrate, VibrateOff } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ToolHeader } from '../../components/islamic/ToolHeader';
import { localDigits } from '../../lib/islamic/hijri';
import type { Language } from '../../lib/translations';

interface Dhikr {
  id: string;
  arabic: string;
  translit: string;
  meaning: { bn: string; en: string };
  target: number;
}

const DHIKRS: Dhikr[] = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللَّهِ', translit: 'SubhanAllah', meaning: { bn: 'আল্লাহ পবিত্র', en: 'Glory be to Allah' }, target: 33 },
  { id: 'alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', translit: 'Alhamdulillah', meaning: { bn: 'সকল প্রশংসা আল্লাহর', en: 'All praise is for Allah' }, target: 33 },
  { id: 'allahuakbar', arabic: 'اللَّهُ أَكْبَرُ', translit: 'Allahu Akbar', meaning: { bn: 'আল্লাহ সবচেয়ে মহান', en: 'Allah is the Greatest' }, target: 34 },
  { id: 'tahlil', arabic: 'لَا إِلَهَ إِلَّا اللَّهُ', translit: 'La ilaha illallah', meaning: { bn: 'আল্লাহ ছাড়া কোনো ইলাহ নেই', en: 'There is no deity but Allah' }, target: 100 },
  { id: 'istighfar', arabic: 'أَسْتَغْفِرُ اللَّهَ', translit: 'Astaghfirullah', meaning: { bn: 'আমি আল্লাহর কাছে ক্ষমা চাই', en: 'I seek forgiveness from Allah' }, target: 100 },
  {
    id: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    translit: "Allahumma salli 'ala Muhammad",
    meaning: { bn: 'হে আল্লাহ! মুহাম্মাদ ﷺ-এর ওপর রহমত বর্ষণ করুন', en: 'O Allah, send blessings upon Muhammad ﷺ' },
    target: 100,
  },
  {
    id: 'hawqala',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    translit: 'La hawla wa la quwwata illa billah',
    meaning: { bn: 'আল্লাহর সাহায্য ছাড়া কোনো শক্তি ও সামর্থ্য নেই', en: 'There is no might nor power except with Allah' },
    target: 100,
  },
];

const TX: Record<Language, { title: string; subtitle: string; tap: string; round: string; total: string; reset: string; done: string; vibrate: string; hint: string; afterSalah: string }> = {
  bn: {
    title: 'ডিজিটাল তাসবিহ',
    subtitle: 'যিকির বেছে নিন, বড় বৃত্তে ট্যাপ করুন (বা স্পেস/এন্টার চাপুন)। আপনার হিসাব এই ডিভাইসে সংরক্ষিত থাকে।',
    tap: 'ট্যাপ করুন',
    round: 'রাউন্ড',
    total: 'আজীবন মোট',
    reset: 'শূন্য করুন',
    done: 'মাশাআল্লাহ! লক্ষ্য পূর্ণ হয়েছে।',
    vibrate: 'কম্পন',
    hint: 'নামাজের পর: সুবহানাল্লাহ ৩৩, আলহামদুলিল্লাহ ৩৩, আল্লাহু আকবার ৩৪ বার (সহিহ মুসলিম ৫৯৭)।',
    afterSalah: 'নামাজ-পরবর্তী তাসবিহ',
  },
  ar: {
    title: 'المسبحة الإلكترونية',
    subtitle: 'اختر الذكر واضغط على الدائرة (أو زر المسافة/الإدخال). يُحفظ العدد على جهازك.',
    tap: 'اضغط',
    round: 'الجولة',
    total: 'المجموع الكلي',
    reset: 'تصفير',
    done: 'ما شاء الله! اكتمل العدد.',
    vibrate: 'الاهتزاز',
    hint: 'بعد الصلاة: سبحان الله ٣٣، الحمد لله ٣٣، الله أكبر ٣٤ (صحيح مسلم ٥٩٧).',
    afterSalah: 'تسبيح ما بعد الصلاة',
  },
  en: {
    title: 'Digital Tasbih',
    subtitle: 'Choose a dhikr and tap the big circle (or press Space/Enter). Your counts are saved on this device.',
    tap: 'Tap',
    round: 'Round',
    total: 'All-time total',
    reset: 'Reset',
    done: 'MashaAllah! Target reached.',
    vibrate: 'Vibration',
    hint: 'After salah: SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 34 times (Sahih Muslim 597).',
    afterSalah: 'After-prayer tasbih',
  },
};

const STORE = 'albayan_tasbih_v1';

export const TasbihPage: React.FC = () => {
  const { language } = useLanguage();
  const tx = TX[language];
  const [active, setActive] = useState(DHIKRS[0].id);
  const [count, setCount] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [vibrate, setVibrate] = useState(true);
  const [pulse, setPulse] = useState(0);
  const [celebrate, setCelebrate] = useState(false);

  const dhikr = DHIKRS.find((d) => d.id === active)!;

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (s) {
        setTotals(s.totals || {});
        setVibrate(s.vibrate !== false);
        if (s.active && DHIKRS.some((d) => d.id === s.active)) setActive(s.active);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ totals, vibrate, active }));
    } catch {
      /* ignore */
    }
  }, [totals, vibrate, active]);

  const tap = useCallback(() => {
    setPulse((p) => p + 1);
    setTotals((t) => ({ ...t, [dhikr.id]: (t[dhikr.id] || 0) + 1 }));
    const next = count + 1;
    const buzz = (p: number | number[]) => {
      if (vibrate && typeof navigator.vibrate === 'function') navigator.vibrate(p);
    };
    if (next >= dhikr.target) {
      setCount(0);
      setRounds((r) => r + 1);
      setCelebrate(true);
      setTimeout(() => setCelebrate(false), 1600);
      buzz([60, 60, 120]);
    } else {
      setCount(next);
      buzz(15);
    }
  }, [count, dhikr, vibrate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        tap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tap]);

  const choose = (id: string) => {
    setActive(id);
    setCount(0);
    setRounds(0);
  };

  const progress = count / dhikr.target;
  const R = 120;
  const C = 2 * Math.PI * R;

  return (
    <div className="pb-20">
      <ToolHeader glyph="س" title={tx.title} subtitle={tx.subtitle} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-5 gap-8">
        {/* dhikr list */}
        <div className="lg:col-span-2 space-y-2 order-2 lg:order-1 stagger">
          {DHIKRS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => choose(d.id)}
              aria-pressed={active === d.id}
              className={`w-full text-start p-3.5 rounded-md border transition-all ${
                active === d.id ? 'bg-emerald-900 border-emerald-900 text-white shadow-md' : 'bg-white border-stone-200 hover:border-emerald-900/40 card-lift'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span dir="rtl" className="font-arabic text-xl leading-loose">{d.arabic}</span>
                <span className={`text-[12.5px] tabular-nums ${active === d.id ? 'text-amber-200' : 'text-stone-400'}`}>
                  ×{localDigits(d.target, language)}
                </span>
              </div>
              <p className={`text-xs ${active === d.id ? 'text-emerald-100' : 'text-stone-500'}`}>
                {d.translit} — {language === 'bn' ? d.meaning.bn : language === 'en' ? d.meaning.en : ''}
              </p>
              <p className={`text-[11.5px] mt-1 ${active === d.id ? 'text-emerald-200/80' : 'text-stone-400'}`}>
                {tx.total}: {localDigits(totals[d.id] || 0, language)}
              </p>
            </button>
          ))}
          <p className="text-xs text-stone-500 leading-relaxed pt-2">{tx.hint}</p>
        </div>

        {/* counter */}
        <div className="lg:col-span-3 order-1 lg:order-2 flex flex-col items-center gap-6">
          <p dir="rtl" className="font-arabic text-3xl sm:text-4xl text-emerald-950 text-center leading-loose anim-fade-in" key={dhikr.id}>
            {dhikr.arabic}
          </p>

          <button
            type="button"
            onClick={tap}
            aria-label={`${tx.tap}: ${dhikr.translit}`}
            className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full select-none touch-manipulation focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-800/30"
          >
            <svg viewBox="0 0 260 260" className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="130" cy="130" r={R} fill="none" stroke="#e7e5e4" strokeWidth="10" />
              <circle
                cx="130"
                cy="130"
                r={R}
                fill="none"
                stroke="url(#tasbihGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - progress)}
                style={{ transition: 'stroke-dashoffset 220ms ease-out' }}
              />
              <defs>
                <linearGradient id="tasbihGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#065f46" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
              </defs>
            </svg>
            <span
              key={pulse}
              className={`absolute inset-5 rounded-full flex flex-col items-center justify-center bg-gradient-to-b from-emerald-800 to-emerald-950 text-white shadow-[inset_0_-8px_24px_rgba(0,0,0,0.35),0_14px_30px_-12px_rgba(6,78,59,0.6)] ${pulse ? 'anim-pop' : ''}`}
            >
              <span className="text-6xl sm:text-7xl font-bold tabular-nums">{localDigits(count, language)}</span>
              <span className="text-xs text-emerald-200 mt-1">/ {localDigits(dhikr.target, language)}</span>
            </span>
          </button>

          <div className="h-6 text-sm font-semibold text-emerald-800" aria-live="polite">
            {celebrate && <span className="anim-fade-up inline-block">{tx.done}</span>}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="px-3 py-1.5 rounded-full bg-stone-100 text-stone-700">
              {tx.round}: <b className="tabular-nums">{localDigits(rounds, language)}</b>
            </span>
            <button
              type="button"
              onClick={() => {
                setCount(0);
                setRounds(0);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 transition-all active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {tx.reset}
            </button>
            <button
              type="button"
              onClick={() => setVibrate((v) => !v)}
              aria-pressed={vibrate}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-stone-200 bg-white hover:bg-stone-50 text-stone-700"
            >
              {vibrate ? <Vibrate className="w-3.5 h-3.5" /> : <VibrateOff className="w-3.5 h-3.5" />} {tx.vibrate}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
