import type { Language, TranslationStrings } from '../translations';

export type ToolKey = 'prayerTimes' | 'duas' | 'tasbih' | 'asmaulHusna' | 'zakat' | 'hijriCalendar' | 'hadith';

export interface ToolInfo {
  key: ToolKey;
  path: string;
  /** emoji-free glyph shown on cards */
  glyph: string;
  title: (t: TranslationStrings, lang: Language) => string;
  desc: Record<Language, string>;
}

export const HADITH_TITLE: Record<Language, string> = { bn: 'নির্বাচিত হাদীছ শরীফ', ar: 'أحاديث مختارة', en: 'Selected Hadis' };

export const TOOLS: ToolInfo[] = [
  {
    key: 'prayerTimes',
    path: '/prayer-times',
    glyph: 'ص',
    title: (t) => t.nav.prayerTimes,
    desc: {
      bn: 'আপনার শহরের আজকের নামাজের সময়, সাহরি-ইফতার ও কিবলার দিক।',
      ar: 'مواقيت الصلاة اليوم في مدينتك، والسحور والإفطار، واتجاه القبلة.',
      en: "Today's prayer times for your city, suhoor & iftar, and the Qibla direction.",
    },
  },
  {
    key: 'duas',
    path: '/duas',
    glyph: 'د',
    title: (t) => t.nav.duas,
    desc: {
      bn: 'সকাল-সন্ধ্যার যিকির ও প্রতিদিনের সহিহ দোয়া — আরবি, উচ্চারণ ও অর্থসহ।',
      ar: 'أذكار الصباح والمساء وأدعية اليوم والليلة من القرآن والسنة.',
      en: 'Morning & evening adhkar and everyday authentic duas with meaning.',
    },
  },
  {
    key: 'tasbih',
    path: '/tasbih',
    glyph: 'س',
    title: (t) => t.nav.tasbih,
    desc: {
      bn: 'এক ট্যাপে যিকির গণনা — লক্ষ্য, কম্পন ও মোট হিসাবসহ।',
      ar: 'عدّاد أذكار بلمسة واحدة مع هدف واهتزاز وإجمالي محفوظ.',
      en: 'Count your dhikr with one tap — targets, vibration and saved totals.',
    },
  },
  {
    key: 'asmaulHusna',
    path: '/asma-ul-husna',
    glyph: 'ا',
    title: (t) => t.nav.asmaulHusna,
    desc: {
      bn: 'আল্লাহ তাআলার ৯৯টি সুন্দর নাম, উচ্চারণ ও অর্থ।',
      ar: 'أسماء الله الحسنى التسعة والتسعون.',
      en: 'The 99 Beautiful Names of Allah with transliteration and meaning.',
    },
  },
  {
    key: 'zakat',
    path: '/zakat',
    glyph: 'ز',
    title: (t) => t.nav.zakat,
    desc: {
      bn: 'নিসাব যাচাই করে আপনার সম্পদের যাকাত সহজে হিসাব করুন।',
      ar: 'احسب زكاة مالك بسهولة بعد التحقق من النصاب.',
      en: 'Check the nisab and calculate the zakat due on your wealth.',
    },
  },
  {
    key: 'hijriCalendar',
    path: '/hijri-calendar',
    glyph: 'ه',
    title: (t) => t.nav.hijriCalendar,
    desc: {
      bn: 'চলতি হিজরি মাসের ক্যালেন্ডার ও আসন্ন ইসলামি দিবসসমূহ।',
      ar: 'تقويم الشهر الهجري الحالي والمناسبات الإسلامية القادمة.',
      en: 'This Hijri month at a glance and upcoming Islamic dates.',
    },
  },
  {
    key: 'hadith',
    path: '/hadis',
    glyph: 'ح',
    title: (_t, lang) => HADITH_TITLE[lang],
    desc: {
      bn: 'সহিহ সূত্রে বর্ণিত নির্বাচিত হাদীছ শরীফ — আরবি মূলপাঠ, অনুবাদ ও সূত্রসহ।',
      ar: 'أحاديث مختارة صحيحة بنصها العربي ومصادرها.',
      en: 'Selected authentic hadis with the Arabic text, translation and source.',
    },
  },
];
