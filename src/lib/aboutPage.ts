import type { Language } from './translations';

/** site_settings key for the "আমাদের সম্পর্কে" page, edited from Admin → আমাদের সম্পর্কে. */
export const ABOUT_SETTING_KEY = 'about_page';

export interface AboutLang {
  title: string;
  /** same syntax as posts: ## heading, > quote, - list, **bold**, *italic* */
  body: string;
}

export interface AboutSetting {
  tr: Partial<Record<Language, AboutLang>>;
  updated_at?: string;
}

export const ABOUT_LANGS: Language[] = ['bn', 'en', 'ar'];

/** Shown until an admin saves the page for the first time. */
export const DEFAULT_ABOUT: AboutSetting = {
  tr: {
    bn: {
      title: 'আমাদের সম্পর্কে',
      body: `**হুজ্জাতুল ইসলাম (Hujjatul Islam)** হলো একটি আধুনিক, বহুভাষিক এবং প্রামাণ্য ইসলামি জ্ঞানচর্চা প্ল্যাটফর্ম। এর মূল লক্ষ্য হলো সমকালীন জ্ঞানপিপাসু পাঠকদের জন্য পবিত্র কুরআন ও সুন্নাহর বিশুদ্ধ শিক্ষাকে নান্দনিক, সহজবোধ্য ও গবেষণামূলক আঙ্গিকে উপস্থাপন করা।

## আমাদের মূল দর্শন ও উদ্দেশ্য

1. **বিশুদ্ধতা ও নির্ভরযোগ্যতা:** প্রতিটি প্রবন্ধ ও তাফসীর নির্ভরযোগ্য তাফসীর গ্রন্থ ও সহিহ হাদীছ শরীফের প্রামাণিক সূত্রের ভিত্তিতে যাচাইকৃত।
2. **বহুভাষিক বিস্তৃতি:** বাংলাভাষী পাঠকদের পাশাপাশি বিশ্বজনীন গবেষকদের জন্য আরবি (العربية) এবং ইংরেজি (English) ভাষার সমৃদ্ধ মেলবন্ধন।
3. **নান্দনিক পঠন অভিজ্ঞতা:** যেকোনো অপ্রয়োজনীয় বা বিভ্রান্তিকর বিজ্ঞাপন ও প্রযুক্তিগত কোলাহলমুক্ত শান্ত, মার্জিত ইসলামি পরিবেশ।

> "যে ব্যক্তি ইলম অন্বেষণে কোনো পথ অবলম্বন করে, আল্লাহ তাআলা তার জন্য জান্নাতের পথ সহজ করে দেন।" — সহিহ মুসলিম`,
    },
  },
};

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim().slice(0, max) : '');

export function normalizeAbout(v: unknown): AboutSetting | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, any>;
  const tr: AboutSetting['tr'] = {};
  for (const l of ABOUT_LANGS) {
    const x = o.tr?.[l];
    if (!x || typeof x !== 'object') continue;
    const t = { title: str(x.title, 200), body: str(x.body, 60000) };
    if (t.title || t.body) tr[l] = t;
  }
  if (!Object.keys(tr).length) return null;
  return { tr, updated_at: typeof o.updated_at === 'string' ? o.updated_at : undefined };
}

/** The page in `lang`, else the first language that has one. */
export function pickAbout(s: AboutSetting | null, lang: Language): AboutLang & { lang: Language } {
  const src = s || DEFAULT_ABOUT;
  for (const l of [lang, ...ABOUT_LANGS.filter((x) => x !== lang)]) {
    const x = src.tr[l];
    if (x?.body || x?.title) return { title: x.title, body: x.body, lang: l };
  }
  return { title: '', body: '', lang };
}
