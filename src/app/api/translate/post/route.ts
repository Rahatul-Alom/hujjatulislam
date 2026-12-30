import { NextRequest, NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'node:crypto';
import { aiCfgFromEnv, googleCfgFromEnv } from '../../../../lib/translate/providers';
import { Fields, Lang, Result, translateFields } from '../../../../lib/translate/pipeline';

/**
 * PUBLIC endpoint used by the "Read in another language" buttons on a post.
 *
 * Why this is safe to expose:
 *  - the caller sends only a post id and a target language (no free text -> nothing to abuse or inject);
 *  - only PUBLISHED posts can be translated (read through the public API + RLS);
 *  - results are cached per (post, language, content-hash): each post/language pair is translated at most once
 *    per version of the text, so the paid services cannot be run up by repeated or scripted requests;
 *  - extra per-IP rate limit and a cap on simultaneous translations.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const LANGS: Lang[] = ['bn', 'ar', 'en'];
const SOURCE_ORDER: Lang[] = ['bn', 'ar', 'en'];
const MAX_CHARS = 30000;
// post ids are UUIDs in schema.sql, but older databases use integer ids: accept both
const POST_ID = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[1-9][0-9]{0,17})$/i;
const CACHE_SECONDS = 60 * 60 * 24 * 90;

const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 20;
}

const inflight = new Map<string, Promise<{ fields: Fields; usedGoogle: boolean; usedAI: boolean }>>();
let running = 0;

class Degraded extends Error {
  constructor(public result: Result) {
    super('degraded');
  }
}

function cachedTranslate(postId: string, from: Lang, to: Lang, hash: string, src: Fields) {
  const run = unstable_cache(
    async () => {
      const google = googleCfgFromEnv();
      const ai = aiCfgFromEnv();
      const r = await translateFields(src, from, to, { google, ai, review: true });
      // never cache a result that skipped the AI review when AI is available (it would stick for months)
      if (ai && !r.usedAI) throw new Degraded(r);
      return { fields: r.fields, usedGoogle: r.usedGoogle, usedAI: r.usedAI };
    },
    ['reader-mt-v2', postId, from, to, hash],
    { revalidate: CACHE_SECONDS }
  );
  return run();
}

export async function POST(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (limited(ip)) return NextResponse.json({ error: 'Too many requests. Please try again in a few minutes.' }, { status: 429 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const postId = String(body?.postId || '');
  const to = body?.to as Lang;
  if (!POST_ID.test(postId) || !LANGS.includes(to)) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  if (!googleCfgFromEnv() && !aiCfgFromEnv()) {
    return NextResponse.json({ error: 'Translation is not available right now.' }, { status: 503 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ error: 'Server is not configured.' }, { status: 503 });
  const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data: post, error } = await sb
    .from('posts')
    .select('id, post_translations(language_code, title, excerpt, content)')
    .eq('id', postId)
    .eq('status', 'published')
    .maybeSingle();
  if (error || !post) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });

  const have = new Map<Lang, any>();
  for (const t of (post as any).post_translations || []) {
    if (t.title?.trim() && t.content?.trim()) have.set(t.language_code, t);
  }
  if (have.has(to)) return NextResponse.json({ error: 'This post already exists in that language.' }, { status: 400 });
  // translate from the version the reader is looking at when it exists, else from the first available one
  const wanted = body?.from as Lang | undefined;
  const from = wanted && have.has(wanted) ? wanted : SOURCE_ORDER.find((l) => have.has(l));
  if (!from) return NextResponse.json({ error: 'Nothing to translate.' }, { status: 404 });

  const s = have.get(from);
  const src: Fields = {
    title: s.title || '',
    excerpt: s.excerpt || '',
    content: String(s.content || '').replace(/\r\n/g, '\n'),
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
  };
  const total = src.title.length + src.excerpt.length + src.content.length;
  if (total > MAX_CHARS) {
    return NextResponse.json({ error: 'This article is too long for instant translation.' }, { status: 413 });
  }
  const hash = createHash('sha256').update(JSON.stringify([src.title, src.excerpt, src.content])).digest('hex').slice(0, 24);
  const flightKey = `${postId}:${from}:${to}:${hash}`;

  try {
    let promise = inflight.get(flightKey);
    if (!promise) {
      if (running >= 3) return NextResponse.json({ error: 'The translator is busy. Please try again in a moment.' }, { status: 429 });
      running++;
      promise = cachedTranslate(postId, from, to, hash, src).finally(() => {
        running--;
        inflight.delete(flightKey);
      });
      inflight.set(flightKey, promise);
    }
    let out;
    let reviewed = true;
    try {
      out = await promise;
    } catch (e) {
      if (e instanceof Degraded) {
        out = { fields: e.result.fields, usedGoogle: e.result.usedGoogle, usedAI: false };
        reviewed = false;
      } else throw e;
    }
    return NextResponse.json(
      {
        from,
        to,
        title: out.fields.title,
        excerpt: out.fields.excerpt,
        content: out.fields.content,
        reviewed: reviewed && out.usedAI,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (e: any) {
    console.error('reader translation failed:', e?.message);
    return NextResponse.json({ error: 'Translation failed. Please try again later.' }, { status: 502 });
  }
}
