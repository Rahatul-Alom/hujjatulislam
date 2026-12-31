/**
 * Server-only: the live-chat AI assistant with three providers (Claude, ChatGPT, Gemini).
 *
 * Keys: the admin saves them in Admin → AI ও টেলিগ্রাম (table public.app_secrets, migration 009). That table
 * can't be read from the browser; this server reads it with SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY).
 * The env variables ANTHROPIC_API_KEY / OPENAI_API_KEY / GEMINI_API_KEY still work as a fallback.
 * Provider choice and model names are not secret: site_settings → "ai_assistant".
 */
import { claudeChat, type ChatResult, type ChatTurn } from './translate/providers';

import { AI_PROVIDERS, normalizeAiSetting, type AiAssistantSetting, type AiProvider } from './aiSetting';
export { AI_SETTING_KEY } from './aiSetting';
import { AI_SETTING_KEY } from './aiSetting';

const SECRET_FOR: Record<AiProvider, string> = { claude: 'anthropic_api_key', openai: 'openai_api_key', gemini: 'gemini_api_key' };
const ENV_FOR: Record<AiProvider, string> = { claude: 'ANTHROPIC_API_KEY', openai: 'OPENAI_API_KEY', gemini: 'GEMINI_API_KEY' };

const supabaseUrl = () => (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const serverKey = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '';
const publicKey = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

/** Headers for the Supabase REST API. New-style keys (sb_…) are not JWTs and go only in `apikey`. */
function restHeaders(key: string): Record<string, string> {
  return key.startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
}

/** Whether this server can read the keys saved in the dashboard. */
export const canReadDashboardKeys = () => Boolean(supabaseUrl() && serverKey());

type Loaded = { at: number; keys: Partial<Record<AiProvider, string>>; setting: AiAssistantSetting };
let cache: Loaded | null = null;
const CACHE_MS = 60_000;

async function load(): Promise<Loaded> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache;
  const keys: Partial<Record<AiProvider, string>> = {};
  for (const p of AI_PROVIDERS) {
    const v = process.env[ENV_FOR[p]];
    if (v) keys[p] = v;
  }
  let setting = normalizeAiSetting(null);
  const url = supabaseUrl();
  if (url) {
    const tasks: Promise<void>[] = [];
    if (serverKey()) {
      tasks.push(
        fetch(`${url}/rest/v1/app_secrets?select=key,value`, { headers: restHeaders(serverKey()), cache: 'no-store' })
          .then(async (res) => {
            if (!res.ok) return;
            const rows: { key: string; value: string }[] = await res.json();
            for (const p of AI_PROVIDERS) {
              const row = rows.find((r) => r.key === SECRET_FOR[p]);
              if (row?.value) keys[p] = row.value; // a key saved in the dashboard wins over the env one
            }
          })
          .catch(() => {}),
      );
    }
    if (publicKey()) {
      tasks.push(
        fetch(`${url}/rest/v1/site_settings?key=eq.${AI_SETTING_KEY}&select=value`, { headers: restHeaders(publicKey()), cache: 'no-store' })
          .then(async (res) => {
            if (!res.ok) return;
            const rows: { value: unknown }[] = await res.json();
            setting = normalizeAiSetting(rows[0]?.value);
          })
          .catch(() => {}),
      );
    }
    await Promise.all(tasks);
  }
  cache = { at: Date.now(), keys, setting };
  return cache;
}

/** Providers to try, in order (the chosen one first, then the others that have a key, as a fallback). */
export async function chatProviders(): Promise<{ provider: AiProvider; key: string; model: string }[]> {
  const { keys, setting } = await load();
  if (!setting.enabled) return [];
  const order = setting.provider === 'auto' ? AI_PROVIDERS : [setting.provider, ...AI_PROVIDERS.filter((p) => p !== setting.provider)];
  return order.filter((p) => keys[p]).map((p) => ({ provider: p, key: keys[p] as string, model: setting.models[p] }));
}

// newer models (Gemini 2.5, GPT-5, o-series) spend part of this budget on hidden reasoning, so keep it roomy
const MAX_OUT = 4096;

async function openaiChat(system: string, messages: ChatTurn[], key: string, model: string): Promise<ChatResult> {
  const res = await fetch(process.env.OPENAI_ENDPOINT || 'https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, max_completion_tokens: MAX_OUT, messages: [{ role: 'system', content: system }, ...messages] }),
  });
  const json: any = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, reason: 'error', message: json?.error?.message || String(res.status) };
  const choice = json?.choices?.[0];
  if (choice?.message?.refusal || choice?.finish_reason === 'content_filter') return { ok: false, reason: 'refusal' };
  const text = String(choice?.message?.content || '').trim();
  return text ? { ok: true, text } : { ok: false, reason: 'error', message: 'empty answer' };
}

async function geminiChat(system: string, messages: ChatTurn[], key: string, model: string): Promise<ChatResult> {
  const base = process.env.GEMINI_ENDPOINT || 'https://generativelanguage.googleapis.com/v1beta/models';
  const res = await fetch(`${base}/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: MAX_OUT },
    }),
  });
  const json: any = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, reason: 'error', message: json?.error?.message || String(res.status) };
  if (json?.promptFeedback?.blockReason) return { ok: false, reason: 'refusal' };
  const cand = json?.candidates?.[0];
  if (cand?.finishReason === 'SAFETY' || cand?.finishReason === 'PROHIBITED_CONTENT') return { ok: false, reason: 'refusal' };
  const text = (cand?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || '').join('').trim();
  return text ? { ok: true, text } : { ok: false, reason: 'error', message: `empty answer (${cand?.finishReason || 'no candidate'})` };
}

function callProvider(provider: AiProvider, system: string, messages: ChatTurn[], key: string, model: string): Promise<ChatResult> {
  return provider === 'claude'
    ? claudeChat(system, messages, { key, model, endpoint: process.env.ANTHROPIC_ENDPOINT || 'https://api.anthropic.com/v1/messages' })
    : provider === 'openai'
      ? openaiChat(system, messages, key, model)
      : geminiChat(system, messages, key, model);
}

/** Admin "test" button: ask every provider that has a key, report each one's answer or exact error. */
export async function testProviders(): Promise<{ provider: AiProvider; model: string; ok: boolean; message: string }[]> {
  cache = null; // read the keys and settings fresh
  const { keys, setting } = await load();
  const out: { provider: AiProvider; model: string; ok: boolean; message: string }[] = [];
  await Promise.all(
    AI_PROVIDERS.filter((p) => keys[p]).map(async (provider) => {
      const model = setting.models[provider];
      try {
        const r = await callProvider(provider, 'Reply with one short sentence.', [{ role: 'user', content: 'Say assalamu alaikum.' }], keys[provider] as string, model);
        out.push({ provider, model, ok: r.ok, message: r.ok ? r.text.slice(0, 200) : r.reason === 'refusal' ? 'refused' : r.message || 'error' });
      } catch (e: any) {
        out.push({ provider, model, ok: false, message: String(e?.message || e) });
      }
    }),
  );
  return out.sort((a, b) => AI_PROVIDERS.indexOf(a.provider) - AI_PROVIDERS.indexOf(b.provider));
}

/** Ask the providers in order; the first answer wins. A refusal is final (another model won't be asked). */
export async function askAssistant(system: string, messages: ChatTurn[]): Promise<ChatResult | null> {
  const list = await chatProviders();
  if (!list.length) return null;
  let last: ChatResult = { ok: false, reason: 'error', message: 'no provider answered' };
  for (const { provider, key, model } of list) {
    try {
      const res = await callProvider(provider, system, messages, key, model);
      if (res.ok || res.reason === 'refusal') return res;
      console.warn(`[chat] ${provider} failed:`, res.message);
      last = res;
    } catch (e) {
      console.warn(`[chat] ${provider} request failed:`, e);
    }
  }
  return last;
}
