'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ToolHeader } from '../../components/islamic/ToolHeader';
import type { Language } from '../../lib/translations';

/** Nisab weights: 20 mithqal of gold ≈ 87.48 g, 200 dirham of silver ≈ 612.36 g. */
const GOLD_NISAB_G = 87.48;
const SILVER_NISAB_G = 612.36;
const STORE = 'albayan_zakat_v1';

type Field = 'cash' | 'bank' | 'goldG' | 'silverG' | 'business' | 'receivable' | 'other' | 'debts' | 'goldPrice' | 'silverPrice';
type Values = Record<Field, string>;
const EMPTY: Values = { cash: '', bank: '', goldG: '', silverG: '', business: '', receivable: '', other: '', debts: '', goldPrice: '', silverPrice: '' };

const TX: Record<
  Language,
  {
    title: string;
    subtitle: string;
    currency: string;
    prices: string;
    goldPrice: string;
    silverPrice: string;
    assets: string;
    liabilities: string;
    fields: Record<Exclude<Field, 'goldPrice' | 'silverPrice'>, string>;
    standard: string;
    silverStd: string;
    goldStd: string;
    net: string;
    nisab: string;
    due: string;
    notDue: string;
    needPrice: string;
    reset: string;
    notes: string[];
    perGram: string;
  }
> = {
  bn: {
    title: 'যাকাত ক্যালকুলেটর',
    subtitle: 'আপনার যাকাতযোগ্য সম্পদ লিখুন। এক চান্দ্র বছর পূর্ণ হওয়া সম্পদ নিসাব পরিমাণ হলে তার ২.৫% যাকাত দিতে হয়।',
    currency: 'মুদ্রা',
    prices: 'আজকের বাজারদর',
    goldPrice: 'সোনার দাম',
    silverPrice: 'রুপার দাম',
    perGram: 'প্রতি গ্রাম',
    assets: 'যাকাতযোগ্য সম্পদ',
    liabilities: 'বাদ যাবে',
    fields: {
      cash: 'হাতে নগদ টাকা',
      bank: 'ব্যাংক / মোবাইল ব্যাংকিং জমা',
      goldG: 'সোনা (গ্রাম)',
      silverG: 'রুপা (গ্রাম)',
      business: 'ব্যবসার পণ্য (বিক্রয়মূল্য)',
      receivable: 'ফেরত পাওয়ার আশা আছে এমন পাওনা',
      other: 'অন্যান্য (শেয়ার, সঞ্চয়পত্র ইত্যাদি)',
      debts: 'এখন পরিশোধযোগ্য ঋণ ও বকেয়া',
    },
    standard: 'নিসাবের মানদণ্ড',
    silverStd: 'রুপা (৬১২.৩৬ গ্রাম)',
    goldStd: 'সোনা (৮৭.৪৮ গ্রাম)',
    net: 'নিট যাকাতযোগ্য সম্পদ',
    nisab: 'নিসাব',
    due: 'প্রদেয় যাকাত (২.৫%)',
    notDue: 'আপনার সম্পদ নিসাবের কম — যাকাত ফরজ নয়।',
    needPrice: 'নিসাব হিসাবের জন্য সোনা/রুপার প্রতি গ্রামের দাম লিখুন।',
    reset: 'সব মুছুন',
    notes: [
      'বসবাসের বাড়ি, ব্যবহারের গাড়ি, আসবাব ও পোশাকে যাকাত নেই।',
      'হানাফি মাযহাবে গরিবদের জন্য বেশি উপকারী হওয়ায় সাধারণত রুপার নিসাব ধরা হয়।',
      'এটি একটি সহায়ক হিসাব; জটিল ক্ষেত্রে একজন নির্ভরযোগ্য আলেমের পরামর্শ নিন।',
    ],
  },
  ar: {
    title: 'حاسبة الزكاة',
    subtitle: 'أدخل أموالك الزكوية. إذا بلغت النصاب وحال عليها الحول وجبت فيها الزكاة بنسبة ٢٫٥٪.',
    currency: 'العملة',
    prices: 'أسعار اليوم',
    goldPrice: 'سعر الذهب',
    silverPrice: 'سعر الفضة',
    perGram: 'للغرام',
    assets: 'الأموال الزكوية',
    liabilities: 'الخصومات',
    fields: {
      cash: 'النقد في اليد',
      bank: 'الأرصدة البنكية',
      goldG: 'الذهب (غرام)',
      silverG: 'الفضة (غرام)',
      business: 'عروض التجارة (بسعر البيع)',
      receivable: 'الديون المرجوّة',
      other: 'أخرى (أسهم، ودائع…)',
      debts: 'الديون الحالّة عليك',
    },
    standard: 'معيار النصاب',
    silverStd: 'الفضة (٦١٢٫٣٦ غ)',
    goldStd: 'الذهب (٨٧٫٤٨ غ)',
    net: 'صافي المال الزكوي',
    nisab: 'النصاب',
    due: 'الزكاة الواجبة (٢٫٥٪)',
    notDue: 'مالك دون النصاب — لا تجب الزكاة.',
    needPrice: 'أدخل سعر غرام الذهب/الفضة لحساب النصاب.',
    reset: 'مسح الكل',
    notes: [
      'لا زكاة في بيت السكن وسيارة الاستعمال والأثاث والملابس.',
      'يعتمد كثير من الفقهاء نصاب الفضة لأنه أنفع للفقراء.',
      'هذه حاسبة مساعدة؛ وفي الحالات المعقّدة راجع أهل العلم.',
    ],
  },
  en: {
    title: 'Zakat Calculator',
    subtitle: 'Enter your zakatable wealth. If it reaches the nisab and a lunar year has passed, 2.5% is due.',
    currency: 'Currency',
    prices: "Today's prices",
    goldPrice: 'Gold price',
    silverPrice: 'Silver price',
    perGram: 'per gram',
    assets: 'Zakatable assets',
    liabilities: 'Deductions',
    fields: {
      cash: 'Cash in hand',
      bank: 'Bank & mobile-wallet balances',
      goldG: 'Gold (grams)',
      silverG: 'Silver (grams)',
      business: 'Business stock (sale value)',
      receivable: 'Money owed to you (recoverable)',
      other: 'Other (shares, savings certificates…)',
      debts: 'Debts & bills due now',
    },
    standard: 'Nisab standard',
    silverStd: 'Silver (612.36 g)',
    goldStd: 'Gold (87.48 g)',
    net: 'Net zakatable wealth',
    nisab: 'Nisab',
    due: 'Zakat due (2.5%)',
    notDue: 'Your wealth is below the nisab — zakat is not obligatory.',
    needPrice: 'Enter the gold/silver price per gram to work out the nisab.',
    reset: 'Clear all',
    notes: [
      'There is no zakat on your home, personal car, furniture or clothes.',
      'Many scholars use the silver nisab as it benefits the poor more.',
      'This is a helper tool; for complex cases please consult a qualified scholar.',
    ],
  },
};

const DEFAULT_CURRENCY: Record<Language, string> = { bn: '৳', ar: 'ر.س', en: '$' };

export const ZakatPage: React.FC = () => {
  const { language: lang } = useLanguage();
  const tx = TX[lang];
  const [v, setV] = useState<Values>(EMPTY);
  const [std, setStd] = useState<'silver' | 'gold'>('silver');
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY[lang]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const s = JSON.parse(raw);
        if (s.v) setV({ ...EMPTY, ...s.v });
        if (s.std === 'gold' || s.std === 'silver') setStd(s.std);
        if (typeof s.currency === 'string' && s.currency) setCurrency(s.currency.slice(0, 6));
      }
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ v, std, currency }));
    } catch {
      /* ignore */
    }
  }, [v, std, currency, loaded]);

  const num = (s: string) => {
    const n = parseFloat(s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/,/g, ''));
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const r = useMemo(() => {
    const gp = num(v.goldPrice);
    const sp = num(v.silverPrice);
    const goldVal = num(v.goldG) * gp;
    const silverVal = num(v.silverG) * sp;
    const assets = num(v.cash) + num(v.bank) + goldVal + silverVal + num(v.business) + num(v.receivable) + num(v.other);
    const net = Math.max(0, assets - num(v.debts));
    const nisab = std === 'silver' ? (sp ? SILVER_NISAB_G * sp : null) : gp ? GOLD_NISAB_G * gp : null;
    const missingMetalPrice = (num(v.goldG) > 0 && !gp) || (num(v.silverG) > 0 && !sp);
    return { net, nisab, due: nisab !== null && net >= nisab ? net * 0.025 : 0, missingMetalPrice };
  }, [v, std]);

  const locale = lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar-SA' : 'en-US';
  const money = (n: number) => `${currency} ${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(n)}`;

  const input = (f: Field, label: string, suffix?: string) => (
    <label key={f} className="block">
      <span className="text-sm text-stone-700">{label}</span>
      <div className="mt-1 flex rounded-md border border-stone-200 bg-white focus-within:ring-2 focus-within:ring-emerald-700/30 focus-within:border-emerald-700">
        <input
          inputMode="decimal"
          value={v[f]}
          onChange={(e) => setV((p) => ({ ...p, [f]: e.target.value }))}
          placeholder="0"
          className="w-full bg-transparent px-3 py-2 text-sm focus:outline-none tabular-nums"
        />
        {suffix && <span className="px-3 py-2 text-xs text-stone-500 border-s border-stone-200 whitespace-nowrap">{suffix}</span>}
      </div>
    </label>
  );

  return (
    <div>
      <ToolHeader glyph="ز" title={tx.title} subtitle={tx.subtitle} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-[1fr_340px] gap-8 items-start">
        <div className="space-y-6">
          <section className="bg-white border border-stone-200 rounded-lg p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-editorial text-lg font-bold">{tx.prices}</h2>
              <label className="flex items-center gap-2 text-sm text-stone-600">
                {tx.currency}
                <input
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.slice(0, 6))}
                  className="w-20 px-2 py-1 rounded border border-stone-200 text-center"
                />
              </label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {input('goldPrice', tx.goldPrice, `${currency} / ${tx.perGram}`)}
              {input('silverPrice', tx.silverPrice, `${currency} / ${tx.perGram}`)}
            </div>
          </section>

          <section className="bg-white border border-stone-200 rounded-lg p-5 sm:p-6 space-y-4">
            <h2 className="font-editorial text-lg font-bold">{tx.assets}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {input('cash', tx.fields.cash, currency)}
              {input('bank', tx.fields.bank, currency)}
              {input('goldG', tx.fields.goldG, 'g')}
              {input('silverG', tx.fields.silverG, 'g')}
              {input('business', tx.fields.business, currency)}
              {input('receivable', tx.fields.receivable, currency)}
              {input('other', tx.fields.other, currency)}
            </div>
          </section>

          <section className="bg-white border border-stone-200 rounded-lg p-5 sm:p-6 space-y-4">
            <h2 className="font-editorial text-lg font-bold">{tx.liabilities}</h2>
            <div className="grid sm:grid-cols-2 gap-4">{input('debts', tx.fields.debts, currency)}</div>
          </section>

          <ul className="text-sm text-stone-600 space-y-1.5 list-disc ps-5">
            {tx.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>

        <aside className="lg:sticky lg:top-24 bg-emerald-950 text-stone-100 rounded-lg p-6 space-y-5 shadow-lg">
          <div>
            <p className="text-xs uppercase tracking-wider text-emerald-200/70 mb-2">{tx.standard}</p>
            <div className="grid grid-cols-2 gap-2">
              {(['silver', 'gold'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStd(s)}
                  className={`text-xs px-2 py-2 rounded border transition-colors ${
                    std === s ? 'bg-amber-400 text-emerald-950 border-amber-400 font-semibold' : 'border-white/15 hover:bg-white/10'
                  }`}
                >
                  {s === 'silver' ? tx.silverStd : tx.goldStd}
                </button>
              ))}
            </div>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-emerald-100/80">{tx.net}</dt>
              <dd className="font-semibold tabular-nums">{money(r.net)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-emerald-100/80">{tx.nisab}</dt>
              <dd className="font-semibold tabular-nums">{r.nisab !== null ? money(r.nisab) : '—'}</dd>
            </div>
          </dl>

          <div className="border-t border-white/10 pt-5" aria-live="polite">
            <p className="text-xs uppercase tracking-wider text-amber-300 mb-1">{tx.due}</p>
            <p key={Math.round(r.due)} className="font-editorial text-3xl font-bold text-amber-100 tabular-nums anim-pop">
              {money(r.due)}
            </p>
            {r.nisab === null || r.missingMetalPrice ? (
              <p className="text-xs text-amber-200/90 mt-2">{tx.needPrice}</p>
            ) : r.net < r.nisab ? (
              <p className="text-xs text-emerald-100/70 mt-2">{tx.notDue}</p>
            ) : null}
          </div>

          <button
            onClick={() => setV((p) => ({ ...EMPTY, goldPrice: p.goldPrice, silverPrice: p.silverPrice }))}
            className="w-full inline-flex items-center justify-center gap-2 text-sm px-3 py-2 rounded border border-white/15 hover:bg-white/10"
          >
            <RotateCcw className="w-4 h-4" />
            {tx.reset}
          </button>
        </aside>
      </div>
    </div>
  );
};
