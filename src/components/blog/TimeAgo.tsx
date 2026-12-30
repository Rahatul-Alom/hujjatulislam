'use client';

import React, { useEffect, useState } from 'react';
import type { Language } from '../../lib/translations';

const LOCALE: Record<Language, string> = { bn: 'bn-BD', ar: 'ar-EG', en: 'en-US' };
const JUST_NOW: Record<Language, string> = { bn: 'এইমাত্র', ar: 'الآن', en: 'just now' };

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/** "৩ দিন আগে" / "3 days ago" / "قبل ٣ أيام" — how long ago `iso` was. */
export function timeAgo(iso: string, lang: Language, now = Date.now()): string {
  const secs = Math.round((now - new Date(iso).getTime()) / 1000);
  if (!Number.isFinite(secs)) return '';
  if (secs < 60) return JUST_NOW[lang];
  for (const [unit, size] of STEPS) {
    if (secs < size) continue;
    // "গতকাল" reads well for days, but "গত মাস" would be wrong for a date 5–8 weeks back: say "১ মাস আগে"
    const numeric = unit === 'day' ? 'auto' : 'always';
    return new Intl.RelativeTimeFormat(LOCALE[lang], { numeric }).format(-Math.floor(secs / size), unit);
  }
  return JUST_NOW[lang];
}

/**
 * How long ago a post was published. The exact date is in the tooltip and `dateTime`.
 * Re-computed in the browser after load, because the server-rendered page is cached for a while.
 */
export const TimeAgo: React.FC<{ date?: string | null; lang: Language; className?: string }> = ({ date, lang, className }) => {
  const [text, setText] = useState(() => (date ? timeAgo(date, lang) : ''));

  useEffect(() => {
    if (!date) return;
    const update = () => setText(timeAgo(date, lang));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [date, lang]);

  if (!date) return null;
  const full = new Date(date).toLocaleDateString(LOCALE[lang], { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <time dateTime={date} title={full} className={className} suppressHydrationWarning>
      {text}
    </time>
  );
};
