'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ToolHeader } from '../../components/islamic/ToolHeader';
import { HIJRI_MONTHS, findHijriDate, hijriLong, hijriParts, localDigits } from '../../lib/islamic/hijri';
import type { Language } from '../../lib/translations';

const LOCALE: Record<Language, string> = { bn: 'bn-BD', ar: 'ar-SA', en: 'en-GB' };

const TX: Record<Language, { title: string; subtitle: string; today: string; upcoming: string; daysLeft: (n: string) => string; isToday: string; white: string; note: string; prev: string; next: string }> = {
  bn: {
    title: 'হিজরি ক্যালেন্ডার',
    subtitle: 'চলতি হিজরি মাস, ইংরেজি তারিখের সাথে মিলিয়ে, এবং আসন্ন গুরুত্বপূর্ণ ইসলামি দিনসমূহ।',
    today: 'আজ',
    upcoming: 'আসন্ন ইসলামি দিবস',
    daysLeft: (n) => `${n} দিন বাকি`,
    isToday: 'আজ',
    white: 'আইয়ামে বীয (১৩–১৫): মাসের এই তিন দিন রোজা রাখা সুন্নত।',
    note: 'তারিখ উম্মুল কুরা হিসাব অনুযায়ী; স্থানীয় চাঁদ দেখার ওপর নির্ভর করে এক দিন আগে-পরে হতে পারে।',
    prev: 'আগের মাস',
    next: 'পরের মাস',
  },
  ar: {
    title: 'التقويم الهجري',
    subtitle: 'الشهر الهجري الحالي مع ما يقابله من التاريخ الميلادي، والمناسبات الإسلامية القادمة.',
    today: 'اليوم',
    upcoming: 'المناسبات القادمة',
    daysLeft: (n) => `بعد ${n} يوم`,
    isToday: 'اليوم',
    white: 'الأيام البيض (١٣–١٥): يُسنّ صيامها من كل شهر.',
    note: 'التواريخ وفق تقويم أم القرى، وقد تختلف بيوم بحسب رؤية الهلال محليًا.',
    prev: 'الشهر السابق',
    next: 'الشهر التالي',
  },
  en: {
    title: 'Hijri Calendar',
    subtitle: 'The current Hijri month alongside Gregorian dates, and upcoming important Islamic days.',
    today: 'Today',
    upcoming: 'Upcoming Islamic dates',
    daysLeft: (n) => `in ${n} days`,
    isToday: 'Today',
    white: "Ayyam al-Bid (13th–15th): it is Sunnah to fast these three days each month.",
    note: 'Dates follow the Umm al-Qura calculation and may differ by a day from local moon sighting.',
    prev: 'Previous month',
    next: 'Next month',
  },
};

const EVENTS: { m: number; d: number; name: Record<Language, string> }[] = [
  { m: 1, d: 1, name: { bn: 'হিজরি নববর্ষ', ar: 'رأس السنة الهجرية', en: 'Islamic New Year' } },
  { m: 1, d: 10, name: { bn: 'আশুরা', ar: 'يوم عاشوراء', en: 'Day of Ashura' } },
  { m: 9, d: 1, name: { bn: 'রমজান শুরু', ar: 'بداية رمضان', en: 'Ramadan begins' } },
  { m: 9, d: 21, name: { bn: 'শেষ দশক (লাইলাতুল কদর অন্বেষণ)', ar: 'العشر الأواخر (تحري ليلة القدر)', en: 'Last ten nights (seek Laylat al-Qadr)' } },
  { m: 10, d: 1, name: { bn: 'ঈদুল ফিতর', ar: 'عيد الفطر', en: 'Eid al-Fitr' } },
  { m: 12, d: 1, name: { bn: 'জিলহজের প্রথম দশক', ar: 'العشر الأوائل من ذي الحجة', en: 'First ten days of Dhul Hijjah' } },
  { m: 12, d: 9, name: { bn: 'আরাফার দিন', ar: 'يوم عرفة', en: 'Day of Arafah' } },
  { m: 12, d: 10, name: { bn: 'ঈদুল আযহা', ar: 'عيد الأضحى', en: 'Eid al-Adha' } },
];

const noon = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Gregorian date (noon) on which the Hijri month containing `d` starts. */
function monthStart(d: Date): Date {
  let x = addDays(noon(d), -(hijriParts(d).day - 1));
  // guard against off-by-one from the calendar data
  for (let i = 0; i < 3 && hijriParts(x).day !== 1; i++) x = addDays(x, hijriParts(x).day > 15 ? 1 : -1);
  return x;
}

export const HijriCalendarPage: React.FC = () => {
  const { language: lang } = useLanguage();
  const tx = TX[lang];
  const [today, setToday] = useState<Date | null>(null);
  const [start, setStart] = useState<Date | null>(null);

  useEffect(() => {
    const now = noon(new Date());
    setToday(now);
    setStart(monthStart(now));
  }, []);

  const month = useMemo(() => {
    if (!start) return null;
    const p = hijriParts(start);
    const days: Date[] = [];
    for (let i = 0; i < 31; i++) {
      const d = addDays(start, i);
      if (hijriParts(d).month !== p.month) break;
      days.push(d);
    }
    return { p, days };
  }, [start]);

  const events = useMemo(() => {
    if (!today) return [];
    return EVENTS.map((e) => ({ ...e, date: findHijriDate(e.m, e.d, today) }))
      .filter((e): e is typeof e & { date: Date } => !!e.date)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 6);
  }, [today]);

  const weekdays = useMemo(() => {
    const f = new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'short' });
    // 2023-01-01 was a Sunday
    return Array.from({ length: 7 }, (_, i) => f.format(new Date(2023, 0, 1 + i, 12)));
  }, [lang]);

  const gFmt = new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'short' });
  const gRange = (a: Date, b: Date) => new Intl.DateTimeFormat(LOCALE[lang], { month: 'long', year: 'numeric' }).formatRange?.(a, b) ?? '';

  return (
    <div>
      <ToolHeader glyph="ه" title={tx.title} subtitle={tx.subtitle}>
        {today && (
          <p className="inline-flex items-center gap-2 text-sm bg-white/5 border border-white/10 rounded px-3 py-1.5">
            <span className="text-amber-300">{tx.today}:</span> {hijriLong(today, lang)}
          </p>
        )}
      </ToolHeader>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-[1fr_320px] gap-8 items-start">
        <section className="bg-white border border-stone-200 rounded-lg p-4 sm:p-6 min-h-[420px]">
          {month && today && start ? (
            <>
              <div className="flex items-center justify-between mb-5">
                <button
                  onClick={() => setStart(monthStart(addDays(start, -2)))}
                  className="p-2 rounded hover:bg-stone-100"
                  aria-label={tx.prev}
                >
                  <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                </button>
                <div className="text-center" key={start.getTime()}>
                  <h2 className="font-editorial text-xl sm:text-2xl font-bold text-emerald-950 anim-fade-in">
                    {HIJRI_MONTHS[lang][month.p.month - 1]} {localDigits(month.p.year, lang)}
                  </h2>
                  <p className="text-xs text-stone-500">{gRange(month.days[0], month.days[month.days.length - 1])}</p>
                </div>
                <button
                  onClick={() => setStart(monthStart(addDays(start, 32)))}
                  className="p-2 rounded hover:bg-stone-100"
                  aria-label={tx.next}
                >
                  <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
                {weekdays.map((w) => (
                  <div key={w} className="text-[12.5px] font-semibold text-stone-500 py-1">
                    {w}
                  </div>
                ))}
                {Array.from({ length: month.days[0].getDay() }, (_, i) => (
                  <div key={`b${i}`} />
                ))}
                {month.days.map((d, i) => {
                  const hd = i + 1;
                  const isToday = sameDay(d, today);
                  const white = hd >= 13 && hd <= 15;
                  const ev = EVENTS.find((e) => e.m === month.p.month && e.d === hd);
                  return (
                    <div
                      key={d.getTime()}
                      title={ev?.name[lang]}
                      className={`relative rounded-md border p-1 sm:p-2 aspect-square sm:aspect-auto sm:min-h-[64px] flex flex-col items-center justify-center transition-colors ${
                        isToday
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow anim-pop'
                          : ev
                            ? 'bg-amber-50 border-amber-200'
                            : white
                              ? 'bg-emerald-50/60 border-emerald-100'
                              : 'border-stone-100 hover:border-stone-300'
                      }`}
                    >
                      <span className="text-base sm:text-lg font-bold leading-none">{localDigits(hd, lang)}</span>
                      <span className={`text-[11.5px] mt-1 leading-none ${isToday ? 'text-emerald-100' : 'text-stone-500'}`}>{gFmt.format(d)}</span>
                      {ev && <span className="absolute top-1 end-1 w-1.5 h-1.5 rounded-full bg-amber-500" />}
                    </div>
                  );
                })}
              </div>
              <p className="mt-5 text-xs text-stone-500 flex items-start gap-2">
                <span className="mt-1 w-3 h-3 rounded-sm bg-emerald-50 border border-emerald-100 shrink-0" />
                {tx.white}
              </p>
            </>
          ) : (
            <div className="h-80 rounded bg-stone-100 animate-pulse" />
          )}
        </section>

        <aside className="space-y-4">
          <h2 className="font-editorial text-lg font-bold">{tx.upcoming}</h2>
          <ul className="space-y-2 stagger">
            {today &&
              events.map((e) => {
                const days = Math.round((e.date.getTime() - today.getTime()) / 86400000);
                return (
                  <li key={`${e.m}-${e.d}`} className="bg-white border border-stone-200 rounded-md p-3 flex items-center gap-3 anim-fade-up">
                    <div className="w-12 text-center shrink-0">
                      <p className="text-lg font-bold text-emerald-900 leading-none">{localDigits(e.d, lang)}</p>
                      <p className="text-[11.5px] text-stone-500 leading-tight mt-0.5">{HIJRI_MONTHS[lang][e.m - 1]}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-stone-900">{e.name[lang]}</p>
                      <p className="text-xs text-stone-500">
                        {new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(e.date)}
                      </p>
                    </div>
                    <span className={`text-[12.5px] px-2 py-0.5 rounded whitespace-nowrap ${days === 0 ? 'bg-emerald-700 text-white' : 'bg-amber-50 text-amber-800'}`}>
                      {days === 0 ? tx.isToday : tx.daysLeft(localDigits(days, lang))}
                    </span>
                  </li>
                );
              })}
          </ul>
          <p className="text-xs text-stone-500 leading-relaxed">{tx.note}</p>
        </aside>
      </div>
    </div>
  );
};
