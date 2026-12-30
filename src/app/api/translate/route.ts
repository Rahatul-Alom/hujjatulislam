import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { aiCfgFromEnv, googleCfgFromEnv } from '../../../lib/translate/providers';
import { FIELD_KEYS, Fields, Lang, proofreadFields, translateFields } from '../../../lib/translate/pipeline';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const LANGS: Lang[] = ['bn', 'ar', 'en'];
const MAX_CHARS = 20000; // per request (all fields together)

// best-effort per-admin rate limit (serverless instances are short-lived, so this is a soft limit)
const hits = new Map<string, number[]>();
function rateLimited(userId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(userId, recent);
  return recent.length > 30;
}

/** Only signed-in ADMINS may use paid translation/AI services. */
async function requireAdmin(req: NextRequest): Promise<{ userId: string } | NextResponse> {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ error: 'Server is not configured.' }, { status: 503 });

  const sb = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return NextResponse.json({ error: 'Invalid or expired session.' }, { status: 401 });
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (isAdmin !== true) return NextResponse.json({ error: 'Administrators only.' }, { status: 403 });
  return { userId: data.user.id };
}

/** Which services are configured (no secrets are returned). */
export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  return NextResponse.json({ google: Boolean(googleCfgFromEnv()), ai: Boolean(aiCfgFromEnv()) });
}

function cleanFields(input: any): Fields | null {
  if (!input || typeof input !== 'object') return null;
  const out: any = {};
  for (const k of FIELD_KEYS) {
    const v = input[k];
    if (v !== undefined && typeof v !== 'string') return null;
    out[k] = (v || '').replace(/\r\n/g, '\n');
  }
  return out as Fields;
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  if (rateLimited(auth.userId)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a few minutes.' }, { status: 429 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const from = body?.from as Lang;
  const to = body?.to as Lang | undefined;
  const fields = cleanFields(body?.fields);
  const action = body?.action;
  if (!LANGS.includes(from) || !fields || (action !== 'translate' && action !== 'proofread')) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (action === 'translate' && (!to || !LANGS.includes(to) || to === from)) {
    return NextResponse.json({ error: 'Choose a different target language.' }, { status: 400 });
  }
  const total = FIELD_KEYS.reduce((n, k) => n + fields[k].length, 0);
  if (total === 0 || !fields.content.trim() && !fields.title.trim()) {
    return NextResponse.json({ error: 'Write a title and some text first.' }, { status: 400 });
  }
  if (total > MAX_CHARS) {
    return NextResponse.json({ error: `The text is too long for one request (${total} > ${MAX_CHARS} characters). Translate it in parts.` }, { status: 413 });
  }

  const google = googleCfgFromEnv();
  const ai = aiCfgFromEnv();
  try {
    if (action === 'proofread') {
      if (!ai) return NextResponse.json({ error: 'AI proof-reading is not configured (ANTHROPIC_API_KEY missing).' }, { status: 503 });
      const r = await proofreadFields(fields, from, { google: null, ai, review: true });
      return NextResponse.json(r);
    }
    if (!google && !ai) {
      return NextResponse.json({ error: 'No translation service is configured. Add GOOGLE_TRANSLATE_API_KEY and/or ANTHROPIC_API_KEY.' }, { status: 503 });
    }
    const review = body?.review !== false;
    const r = await translateFields(fields, from, to as Lang, { google, ai: review || !google ? ai : null, review });
    return NextResponse.json(r);
  } catch (e: any) {
    console.error('translate failed:', e?.message);
    // upstream messages contain no secrets (keys are only ever sent in headers/query to the provider)
    return NextResponse.json({ error: String(e?.message || 'Translation failed').slice(0, 300) }, { status: 502 });
  }
}
