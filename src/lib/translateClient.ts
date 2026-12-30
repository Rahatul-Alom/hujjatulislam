import { supabase, isSupabaseConfigured } from './supabase';

export type Lang = 'bn' | 'ar' | 'en';
export interface TrFields {
  title: string;
  excerpt: string;
  content: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
}
export interface TrResult {
  fields: TrFields;
  notes: string[];
  usedGoogle: boolean;
  usedAI: boolean;
}

async function authHeader(): Promise<Record<string, string>> {
  if (!isSupabaseConfigured) throw new Error('Translation needs a configured Supabase login (not available in demo mode).');
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Please sign in again.');
  return { Authorization: `Bearer ${token}` };
}

async function parse(res: Response) {
  const json: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error || `Request failed (${res.status})`);
  return json;
}

export async function getTranslateServices(): Promise<{ google: boolean; ai: boolean }> {
  return parse(await fetch('/api/translate', { headers: await authHeader() }));
}

export async function translatePost(from: Lang, to: Lang, fields: TrFields, review: boolean): Promise<TrResult> {
  return parse(
    await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeader()) },
      body: JSON.stringify({ action: 'translate', from, to, fields, review }),
    })
  );
}

export async function proofreadPost(lang: Lang, fields: TrFields): Promise<TrResult> {
  return parse(
    await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeader()) },
      body: JSON.stringify({ action: 'proofread', from: lang, fields }),
    })
  );
}

/** Reader-side: translate a PUBLISHED post into a language it does not have yet. */
export async function translateForReader(postId: string, to: Lang, from?: Lang): Promise<{
  from: Lang;
  to: Lang;
  title: string;
  excerpt: string;
  content: string;
  reviewed: boolean;
}> {
  return parse(
    await fetch('/api/translate/post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId, to, from }),
    })
  );
}
