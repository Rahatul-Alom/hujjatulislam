import type { Language } from './translations';
import { HADITHS } from './islamic/hadith';

/**
 * The hadis library lives in public.hadiths (migration 008) and is managed from Admin → হাদীছ শরীফ সংকলন.
 * site_settings['hadith_today'] = { hadith_id } picks the one on the home page; null = a different one each day.
 * Until the migration is run the built-in list below is used, so the site never shows an empty section.
 */
export const HADITH_TODAY_KEY = 'hadith_today';

export const HADIS_LANGS: Language[] = ['bn', 'en', 'ar'];

export type LangText = Partial<Record<Language, string>>;

export interface HadisItem {
  id: number;
  arabic: string;
  text: LangText;
  narrator: LangText;
  source: LangText;
  topic: LangText;
  sort_order: number;
  is_published: boolean;
}

export interface HadisToday {
  hadith_id: number | null;
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function langText(v: unknown, max: number): LangText {
  const out: LangText = {};
  if (!v || typeof v !== 'object') return out;
  for (const l of HADIS_LANGS) {
    const s = str((v as Record<string, unknown>)[l], max);
    if (s) out[l] = s;
  }
  return out;
}

/** Validate a row from the database (or the admin form). */
export function normalizeHadis(row: any): HadisItem | null {
  if (!row || typeof row !== 'object') return null;
  const id = Number(row.id);
  if (!Number.isFinite(id)) return null;
  return {
    id,
    arabic: str(row.arabic, 4000),
    text: langText(row.text, 4000),
    narrator: langText(row.narrator, 300),
    source: langText(row.source, 300),
    topic: langText(row.topic, 100),
    sort_order: Number.isFinite(Number(row.sort_order)) ? Number(row.sort_order) : 0,
    is_published: row.is_published !== false,
  };
}

export function normalizeHadisToday(v: unknown): HadisToday {
  const id = v && typeof v === 'object' ? Number((v as any).hadith_id) : NaN;
  return { hadith_id: Number.isFinite(id) && id > 0 ? id : null };
}

/** The value in `lang`, else the first language that has one. */
export function inLang(t: LangText, lang: Language): { value: string; lang: Language } {
  for (const l of [lang, ...HADIS_LANGS.filter((x) => x !== lang)]) {
    if (t[l]) return { value: t[l]!, lang: l };
  }
  return { value: '', lang };
}

/** True when there is something worth showing. */
export const hasHadisContent = (h: HadisItem) => !!h.arabic || HADIS_LANGS.some((l) => !!h.text[l]);

/** The built-in list, used until migration 008 is run. */
export const BUILTIN_HADIS: HadisItem[] = HADITHS.map((h, i) => ({
  id: h.id,
  arabic: h.arabic,
  text: h.text,
  narrator: h.narrator,
  source: h.source,
  topic: h.topic,
  sort_order: (i + 1) * 10,
  is_published: true,
}));

/** Day number in the reader's own calendar (changes at local midnight). */
function dayIndex(date: Date): number {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000);
  return day + date.getFullYear();
}

/** The admin's pick if it is still published, else the same rotating hadis for everyone on a given day. */
export function pickTodayHadis(list: HadisItem[], today: HadisToday, date = new Date()): HadisItem | null {
  const shown = list.filter((h) => h.is_published && hasHadisContent(h));
  if (!shown.length) return null;
  const pinned = today.hadith_id != null ? shown.find((h) => h.id === today.hadith_id) : undefined;
  return pinned || shown[dayIndex(date) % shown.length];
}
