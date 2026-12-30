import { NextRequest, NextResponse } from 'next/server';
import { googleCfgFromEnv, googleTranslate } from '../../../../lib/translate/providers';
import { decodeEntities } from '../../../../lib/translate/markup';

/**
 * PUBLIC: short texts shown on a page (article titles and excerpts, category names, questions, comments …)
 * machine-translated into the reader's language when no saved translation exists. Used by <AutoTranslate />.
 *
 * Limits: only this site's own pages, small batches, a per-visitor rate limit, and a shared cache so the same
 * text is sent to Google only once per language.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const LANGS = ['bn', 'ar', 'en'] as const;
type Lang = (typeof LANGS)[number];
const MAX_ITEMS = 60;
const MAX_ITEM_CHARS = 1200;
const MAX_TOTAL = 12000;

const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 120;
}

// text → translation, per target language (kept while this server instance lives)
const cache = new Map<string, string>();
const MAX_CACHE = 30000;
const remember = (k: string, v: string) => {
  if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string);
  cache.set(k, v);
};

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Guess the source language from the script (Bengali / Arabic letters), else English. */
function sourceOf(text: string): Lang {
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';
  if (/[\u0600-\u06FF]/.test(text)) return 'ar';
  return 'en';
}

export async function POST(req: NextRequest) {
  // only this site's own pages (blocks other websites from using it as a free translator)
  const origin = req.headers.get('origin');
  if (origin) {
    let same = false;
    try {
      same = new URL(origin).host === (req.headers.get('x-forwarded-host') || req.headers.get('host'));
    } catch {}
    if (!same) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  const ip = req.headers.get('x-real-ip') || (req.headers.get('x-forwarded-for') || '').split(',').pop()?.trim() || 'anon';
  if (limited(ip)) return NextResponse.json({ error: 'rate_limited' }, { status: 429 });

  const body = await req.json().catch(() => null);
  const to = body?.to as Lang;
  const texts = body?.texts;
  if (!LANGS.includes(to) || !Array.isArray(texts) || texts.length === 0 || texts.length > MAX_ITEMS) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }
  let total = 0;
  for (const t of texts) {
    if (typeof t !== 'string' || t.length > MAX_ITEM_CHARS) return NextResponse.json({ error: 'invalid' }, { status: 400 });
    total += t.length;
  }
  if (total > MAX_TOTAL) return NextResponse.json({ error: 'too_long' }, { status: 413 });

  const cfg = googleCfgFromEnv();
  if (!cfg) return NextResponse.json({ error: 'unavailable' }, { status: 503 });

  const out: string[] = texts.map((t: string) => cache.get(`${to}|${t}`) ?? '');
  // group what's missing by source language (one Google call per source)
  const groups = new Map<Lang, number[]>();
  texts.forEach((t: string, i: number) => {
    if (out[i] || !t.trim()) return;
    const src = sourceOf(t);
    if (src === to) {
      out[i] = t;
      return;
    }
    groups.set(src, [...(groups.get(src) || []), i]);
  });

  try {
    await Promise.all(
      [...groups].map(async ([src, idxs]) => {
        const res = await googleTranslate(idxs.map((i) => escapeHtml(texts[i])), src, to, cfg);
        idxs.forEach((i, k) => {
          const v = decodeEntities(res[k] || '').trim();
          if (v) {
            out[i] = v;
            remember(`${to}|${texts[i]}`, v);
          }
        });
      }),
    );
  } catch (e: any) {
    console.warn('[translate/text] failed:', e?.message);
    if (out.every((v) => !v)) return NextResponse.json({ error: 'failed' }, { status: 502 });
  }
  return NextResponse.json({ texts: out });
}
