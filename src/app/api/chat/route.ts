import { NextRequest, NextResponse } from 'next/server';
import type { ChatTurn } from '../../../lib/translate/providers';
import { askAssistant, canReadDashboardKeys, chatProviders } from '../../../lib/aiChat';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_TURNS = 12; // history sent to the model
const MAX_MSG_CHARS = 1500;
const MAX_TOTAL_CHARS = 9000;

// best-effort per-visitor limit (serverless instances are short-lived, so this is a soft limit)
const hits = new Map<string, number[]>();
function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 15;
}

const SYSTEM = `You are "হুজ্জাতুল ইসলাম সহকারী" (Hujjatul Islam Assistant), the chat helper of Hujjatul Islam, a Bengali / Arabic / English Islamic knowledge website rooted in the Quran and Sunnah.

How to answer:
- Reply in the language the visitor writes in (Bengali, Arabic or English). Bengali is the default.
- Be brief and clear: a few short paragraphs or a short list. Plain text only, no markdown headings or tables.
- Give the practical answer first, especially when the question is urgent (for example how to pray while travelling, what to do when a prayer was missed, wudu or ghusl doubts, fasting while sick, rulings needed right now).
- Quote a Quran verse or hadith only when you are sure of it, and name its reference (surah:ayah, or the hadith collection). Never invent a reference or a hadith.
- Where scholars differ, say so briefly and mention the Hanafi position, which most readers follow, without dismissing others.
- For detailed personal fatwa matters (divorce, inheritance shares, business contracts, medical cases, disputes), give general guidance only and advise the visitor to ask a qualified scholar; they can send their question through the site's "সুওয়াল-জওয়াব" (Q&A) page or the WhatsApp / Telegram buttons in this chat window.
- If someone may be in danger (self-harm, abuse, a medical emergency), tell them first to contact local emergency services or someone they trust now.
- Stay on Islamic and site-related topics; politely decline anything else. Do not claim to be a mufti or a human.`;

/** Whether the AI assistant is available (no secrets returned). */
export async function GET() {
  const list = await chatProviders().catch(() => []);
  // store: whether this server can read keys saved in the dashboard (shown on the admin AI screen)
  return NextResponse.json({ ai: list.length > 0, store: canReadDashboardKeys() });
}

function cleanMessages(input: unknown): ChatTurn[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;
  const turns: ChatTurn[] = [];
  for (const m of input.slice(-MAX_TURNS)) {
    if (!m || typeof m !== 'object') return null;
    const role = (m as any).role;
    const content = (m as any).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null;
    const text = content.trim().slice(0, MAX_MSG_CHARS);
    if (text) turns.push({ role, content: text });
  }
  // the conversation must start with the visitor and end with their new message
  while (turns.length && turns[0].role !== 'user') turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== 'user') return null;
  let total = 0;
  for (let i = turns.length - 1; i >= 0; i--) {
    total += turns[i].content.length;
    if (total > MAX_TOTAL_CHARS) {
      const kept = turns.slice(i + 1);
      while (kept.length && kept[0].role !== 'user') kept.shift();
      return kept.length ? kept : null;
    }
  }
  return turns;
}

export async function POST(req: NextRequest) {
  // only this site's own pages may use the assistant (blocks other websites from spending the AI budget through visitors' browsers)
  const origin = req.headers.get('origin');
  if (origin) {
    let sameSite = false;
    try {
      sameSite = new URL(origin).host === (req.headers.get('x-forwarded-host') || req.headers.get('host'));
    } catch {}
    if (!sameSite) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  // x-real-ip is set by the hosting platform (Vercel); x-forwarded-for can carry client-supplied entries
  const ip = req.headers.get('x-real-ip') || (req.headers.get('x-forwarded-for') || '').split(',').pop()?.trim() || 'anon';
  if (rateLimited(ip)) return NextResponse.json({ error: 'rate_limited' }, { status: 429 });

  const body = await req.json().catch(() => null);
  const messages = cleanMessages(body?.messages);
  if (!messages) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  try {
    const res = await askAssistant(SYSTEM, messages);
    if (!res) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
    if (res.ok) return NextResponse.json({ reply: res.text });
    if (res.reason === 'refusal') return NextResponse.json({ error: 'refusal' }, { status: 422 });
    console.warn('[chat] AI error:', res.message);
    return NextResponse.json({ error: 'failed' }, { status: 502 });
  } catch (e) {
    console.warn('[chat] request failed:', e);
    return NextResponse.json({ error: 'failed' }, { status: 502 });
  }
}
