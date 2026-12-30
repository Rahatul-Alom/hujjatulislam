import type { Language } from '../translations';

/**
 * Hijri (Umm al-Qura) dates through the browser's built-in Intl calendar support — no library, no network.
 * Dates can differ by a day from local moon-sighting announcements.
 */
const LOCALE: Record<Language, string> = { bn: 'bn-BD', ar: 'ar-SA', en: 'en-GB' };

function fmt(lang: Language, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(`${LOCALE[lang]}-u-ca-islamic-umalqura`, opts);
}

/** "১৪ রজব ১৪৪৮ হিজরি" / "١٤ رجب ١٤٤٨ هـ" / "14 Rajab 1448 AH" */
export function hijriLong(date: Date, lang: Language): string {
  try {
    // ICU's Bengali data labels the era “যুগ”, so compose that one by hand
    if (lang === 'bn') {
      const p = hijriParts(date);
      if (!p.month) return '';
      return `${localDigits(p.day, 'bn')} ${HIJRI_MONTHS.bn[p.month - 1]} ${localDigits(p.year, 'bn')} হিজরি`;
    }
    return fmt(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  } catch {
    return '';
  }
}

/** numeric parts of the Hijri date (always Latin digits) */
export function hijriParts(date: Date): { day: number; month: number; year: number } {
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value.replace(/\D/g, '') || 0);
  return { day: get('day'), month: get('month'), year: get('year') };
}

export const HIJRI_MONTHS: Record<Language, string[]> = {
  en: ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah'],
  bn: ['মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল', 'জমাদিউস সানি', 'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ'],
  ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
};

/** Find the Gregorian date of a given Hijri day (searches forward from `from`, up to ~400 days). */
export function findHijriDate(month: number, day: number, from = new Date()): Date | null {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12);
  for (let i = 0; i < 400; i++) {
    const p = hijriParts(d);
    if (p.month === month && p.day === day) return new Date(d);
    d.setDate(d.getDate() + 1);
  }
  return null;
}

/** localized digits for a number */
export function localDigits(n: number | string, lang: Language): string {
  const s = String(n);
  if (lang === 'bn') return s.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  if (lang === 'ar') return s.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  return s;
}
