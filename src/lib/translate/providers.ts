import { decodeEntities } from './markup';

/**
 * `free: true` = Google's public, key-less endpoint (the one browser extensions use). It needs no setup and
 * no billing, so reader translation works out of the box. Set GOOGLE_TRANSLATE_API_KEY to use the official
 * Cloud Translation API instead, or DISABLE_FREE_TRANSLATE=true to turn the free fallback off.
 */
export interface GoogleCfg { key: string; endpoint: string; free?: boolean }
export interface AiCfg { key: string; model: string; endpoint: string }

const FREE_ENDPOINT = 'https://clients5.google.com/translate_a/t';

export const googleCfgFromEnv = (): GoogleCfg | null => {
  if (process.env.GOOGLE_TRANSLATE_API_KEY) {
    return {
      key: process.env.GOOGLE_TRANSLATE_API_KEY,
      endpoint: process.env.GOOGLE_TRANSLATE_ENDPOINT || 'https://translation.googleapis.com/language/translate/v2',
    };
  }
  if (process.env.DISABLE_FREE_TRANSLATE === 'true') return null;
  return { key: '', endpoint: process.env.FREE_TRANSLATE_ENDPOINT || FREE_ENDPOINT, free: true };
};

export const aiCfgFromEnv = (): AiCfg | null =>
  process.env.ANTHROPIC_API_KEY
    ? {
        key: process.env.ANTHROPIC_API_KEY,
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-6',
        endpoint: process.env.ANTHROPIC_ENDPOINT || 'https://api.anthropic.com/v1/messages',
      }
    : null;

/** Google Cloud Translation v2 (Basic). `texts` are HTML fragments. Batches of <=100 segments / ~20k chars. */
export async function googleTranslate(texts: string[], source: string, target: string, cfg: GoogleCfg): Promise<string[]> {
  if (cfg.free) return freeGoogleTranslate(texts, source, target, cfg);
  const out: string[] = new Array(texts.length).fill('');
  let batch: number[] = [];
  let size = 0;
  const flush = async () => {
    if (!batch.length) return;
    const res = await fetch(`${cfg.endpoint}?key=${encodeURIComponent(cfg.key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: batch.map((i) => texts[i]), source, target, format: 'html' }),
    });
    const json: any = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Google Translate error: ${json?.error?.message || res.status}`);
    const tr = json?.data?.translations;
    if (!Array.isArray(tr) || tr.length !== batch.length) throw new Error('Google Translate returned an unexpected response');
    batch.forEach((idx, k) => (out[idx] = tr[k].translatedText as string));
    batch = [];
    size = 0;
  };
  for (let i = 0; i < texts.length; i++) {
    if (!texts[i].trim()) continue;
    if (batch.length >= 100 || size + texts[i].length > 20000) await flush();
    batch.push(i);
    size += texts[i].length;
  }
  await flush();
  return out;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Key-less Google endpoint. Takes several `q` values per POST and answers with a JSON array of strings in the
 * same order; `format=html` keeps <b>/<i> and the translate="no" spans that protect Arabic text.
 */
async function freeGoogleTranslate(texts: string[], source: string, target: string, cfg: GoogleCfg): Promise<string[]> {
  const out: string[] = new Array(texts.length).fill('');
  const batches: number[][] = [];
  let batch: number[] = [];
  let size = 0;
  for (let i = 0; i < texts.length; i++) {
    if (!texts[i].trim()) continue;
    if (batch.length && (batch.length >= 40 || size + texts[i].length > 4500)) {
      batches.push(batch);
      batch = [];
      size = 0;
    }
    batch.push(i);
    size += texts[i].length;
  }
  if (batch.length) batches.push(batch);

  const runBatch = async (idxs: number[]) => {
    const url = `${cfg.endpoint}?client=dict-chrome-ex&sl=${encodeURIComponent(source)}&tl=${encodeURIComponent(target)}&format=html`;
    const body = idxs.map((i) => `q=${encodeURIComponent(texts[i])}`).join('&');
    let lastErr: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
          body,
          signal: AbortSignal.timeout(20000),
          cache: 'no-store',
        });
        if (!res.ok) throw new Error(`Translate service error (${res.status})`);
        const json: any = await res.json();
        const list: unknown[] = Array.isArray(json) ? json : [];
        if (list.length !== idxs.length) throw new Error('Translate service returned an unexpected response');
        idxs.forEach((idx, k) => {
          const v = list[k];
          // some answers come as [text, detectedLanguage]
          out[idx] = typeof v === 'string' ? v : Array.isArray(v) ? String(v[0] ?? '') : '';
        });
        return;
      } catch (e) {
        lastErr = e;
        await sleep(500 * (attempt + 1));
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error('Translation failed');
  };

  // a few batches in parallel keeps long articles fast without hammering the endpoint
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(3, batches.length) }, async () => {
      while (next < batches.length) await runBatch(batches[next++]);
    })
  );
  return out;
}

/** One Claude call. Returns the text of the answer. */
export async function claude(system: string, user: string, cfg: AiCfg, maxTokens = 8000): Promise<string> {
  const res = await fetch(cfg.endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: cfg.model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });
  const json: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`AI service error: ${json?.error?.message || res.status}`);
  const text = (json?.content || []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
  if (!text.trim()) throw new Error('AI service returned an empty answer');
  return text;
}

export { decodeEntities };

export type ChatTurn = { role: 'user' | 'assistant'; content: string };
export type ChatResult = { ok: true; text: string } | { ok: false; reason: 'refusal' | 'error'; message?: string };

/** A short multi-turn answer for the site's chat assistant. */
export async function claudeChat(system: string, messages: ChatTurn[], cfg: AiCfg): Promise<ChatResult> {
  const official = /^https:\/\/api\.anthropic\.com\//.test(cfg.endpoint);
  const headers: Record<string, string> = { 'content-type': 'application/json', 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01' };
  const body: Record<string, unknown> = {
    model: cfg.model,
    max_tokens: 4000,
    system,
    messages,
    // quick chat answers: low effort keeps replies fast and cheap
    output_config: { effort: 'low' },
  };
  if (official) {
    // if a safety check declines the request, let the API retry it on a fallback model inside the same call
    headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
    body.fallbacks = 'default';
  }
  const res = await fetch(cfg.endpoint, { method: 'POST', headers, body: JSON.stringify(body) });
  const json: any = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, reason: 'error', message: json?.error?.message || String(res.status) };
  if (json?.stop_reason === 'refusal') return { ok: false, reason: 'refusal' };
  const text = (json?.content || []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('').trim();
  return text ? { ok: true, text } : { ok: false, reason: 'error', message: 'empty answer' };
}
