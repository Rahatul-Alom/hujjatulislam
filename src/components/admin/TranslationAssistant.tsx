'use client';

import React, { useEffect, useState } from 'react';
import { Languages, SpellCheck, Undo2, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Lang, TrFields, getTranslateServices, proofreadPost, translatePost } from '../../lib/translateClient';

type Translations = Record<Lang, any>;
interface Props {
  translations: Translations;
  activeLang: Lang;
  onChange: (next: Translations) => void;
}

const NAMES: Record<Lang, string> = { bn: 'বাংলা', ar: 'العربية', en: 'English' };
const KEYS: (keyof TrFields)[] = ['title', 'excerpt', 'content', 'meta_title', 'meta_description', 'meta_keywords'];

const pick = (t: any): TrFields =>
  Object.fromEntries(KEYS.map((k) => [k, String(t?.[k] || '')])) as unknown as TrFields;
const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

export const TranslationAssistant: React.FC<Props> = ({ translations, activeLang, onChange }) => {
  const [open, setOpen] = useState(false);
  const [targets, setTargets] = useState<Record<Lang, boolean>>({ bn: true, ar: true, en: true });
  const [review, setReview] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notes, setNotes] = useState<{ lang: string; items: string[]; engine: string }[]>([]);
  const [backup, setBackup] = useState<Translations | null>(null);
  const [services, setServices] = useState<{ google: boolean; ai: boolean } | null>(null);

  useEffect(() => {
    if (open && !services) getTranslateServices().then(setServices).catch((e) => setError(e.message));
  }, [open, services]);

  const others = (['bn', 'ar', 'en'] as Lang[]).filter((l) => l !== activeLang);
  const source = pick(translations[activeLang]);
  const ready = source.title.trim() && source.content.trim();

  const run = async (job: () => Promise<void>) => {
    setError('');
    setNotes([]);
    try {
      await job();
    } catch (e: any) {
      setError(e?.message || 'কিছু একটা ভুল হয়েছে।');
    } finally {
      setBusy('');
    }
  };

  const translateAll = () =>
    run(async () => {
      const chosen = others.filter((l) => targets[l]);
      if (!chosen.length) throw new Error('অন্তত একটি ভাষা নির্বাচন করুন।');
      const overwrite = chosen.filter((l) => String(translations[l]?.content || '').trim());
      if (overwrite.length && !window.confirm(`${overwrite.map((l) => NAMES[l]).join(', ')} ভাষার বিদ্যমান লেখা মুছে নতুন অনুবাদ বসবে। চালিয়ে যাবেন? (পরে "পূর্বাবস্থায়" বাটনে ফেরত আনা যাবে)`)) return;

      const snapshot = structuredClone(translations);
      let next: Translations = structuredClone(translations);
      const all: { lang: string; items: string[]; engine: string }[] = [];
      for (const to of chosen) {
        setBusy(`${NAMES[to]} ভাষায় অনুবাদ হচ্ছে…`);
        const r = await translatePost(activeLang, to, source, review);
        next = {
          ...next,
          [to]: {
            ...next[to],
            ...r.fields,
            reading_time_min: Math.max(1, Math.round(words(r.fields.content) / 200)),
          },
        };
        onChange(next); // show each language as soon as it is ready
        all.push({
          lang: NAMES[to],
          items: r.notes,
          engine: [r.usedGoogle ? 'Google Translate' : '', r.usedAI ? 'AI রিভিউ' : ''].filter(Boolean).join(' + ') || '—',
        });
        setNotes([...all]);
      }
      setBackup(snapshot);
    });

  const proofread = () =>
    run(async () => {
      setBusy('AI বানান ও ব্যাকরণ পরীক্ষা করছে…');
      const snapshot = structuredClone(translations);
      const r = await proofreadPost(activeLang, source);
      onChange({ ...translations, [activeLang]: { ...translations[activeLang], ...r.fields } });
      setBackup(snapshot);
      setNotes([{ lang: NAMES[activeLang], items: r.notes.length ? r.notes : ['কোনো সংশোধন প্রয়োজন হয়নি।'], engine: 'AI' }]);
    });

  const undo = () => {
    if (!backup) return;
    onChange(backup);
    setBackup(null);
    setNotes([]);
  };

  const noService = services && !services.google && !services.ai;

  return (
    <div className="bg-white border border-stone-200 rounded-sm">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950 text-white rounded-xs text-xs font-semibold hover:bg-emerald-900"
        >
          <Languages className="w-3.5 h-3.5" />
          অনুবাদ করুন (Translate)
        </button>
        <button
          type="button"
          onClick={proofread}
          disabled={!ready || Boolean(busy)}
          title="বর্তমান ট্যাবের লেখার বানান, ব্যাকরণ ও যতিচিহ্ন AI দিয়ে ঠিক করুন"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-stone-300 text-stone-800 rounded-xs text-xs font-semibold hover:bg-stone-50 disabled:opacity-50"
        >
          <SpellCheck className="w-3.5 h-3.5" />
          বানান ও ব্যাকরণ (AI)
        </button>
        {backup && (
          <button
            type="button"
            onClick={undo}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-300 text-amber-900 rounded-xs text-xs font-semibold hover:bg-amber-100"
          >
            <Undo2 className="w-3.5 h-3.5" />
            পূর্বাবস্থায় ফিরুন
          </button>
        )}
        {busy && (
          <span className="flex items-center gap-1.5 text-xs text-stone-600" role="status">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            {busy}
          </span>
        )}
      </div>

      {open && (
        <div className="border-t border-stone-200 p-4 space-y-3 text-xs bg-stone-50/60">
          <p className="text-stone-700">
            <strong>{NAMES[activeLang]}</strong> ট্যাবের লেখা (শিরোনাম, সারসংক্ষেপ, মূল লেখা ও SEO ফিল্ড) অনুবাদ হবে:
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {others.map((l) => (
              <label key={l} className="flex items-center gap-1.5">
                <input type="checkbox" checked={targets[l]} onChange={(e) => setTargets({ ...targets, [l]: e.target.checked })} />
                {NAMES[l]}
              </label>
            ))}
          </div>
          <label className="flex items-start gap-1.5">
            <input type="checkbox" className="mt-0.5" checked={review} onChange={(e) => setReview(e.target.checked)} />
            <span>
              <strong>AI দিয়ে ভুল সংশোধন (প্রস্তাবিত)</strong> — গুগলের অনুবাদ AI আবার মূল লেখার সাথে মিলিয়ে অর্থ, ব্যাকরণ ও বানান ঠিক করে।
            </span>
          </label>
          {services && (
            <p className="text-stone-500">
              সেবা: Google Translate {services.google ? '✔' : '✘ (কী নেই)'} · AI {services.ai ? '✔' : '✘ (কী নেই)'}
            </p>
          )}
          {noService && (
            <p className="text-rose-700">
              কোনো অনুবাদ সেবা চালু নেই। সার্ভারে <code>GOOGLE_TRANSLATE_API_KEY</code> এবং/অথবা <code>ANTHROPIC_API_KEY</code> সেট করুন (DEPLOYMENT.md দেখুন)।
            </p>
          )}
          <button
            type="button"
            onClick={translateAll}
            disabled={!ready || Boolean(busy) || Boolean(noService)}
            className="px-4 py-2 bg-emerald-900 text-white rounded-xs font-semibold hover:bg-emerald-800 disabled:opacity-50"
          >
            অনুবাদ শুরু করুন
          </button>
          {!ready && <p className="text-amber-800">আগে এই ট্যাবে শিরোনাম ও মূল লেখা লিখুন।</p>}
        </div>
      )}

      {error && (
        <p role="alert" className="mx-3 mb-3 p-2.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xs">
          {error}
        </p>
      )}

      {notes.length > 0 && (
        <div className="mx-3 mb-3 space-y-2">
          <p className="flex items-start gap-1.5 p-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xs">
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>
              এটি মেশিন/AI-জেনারেটেড। <strong>পবিত্র কুরআন শরীফের আয়াত, হাদীছ শরীফের উদ্ধৃতি, রেফারেন্স নম্বর ও ধর্মীয় বিষয় প্রকাশের আগে নিজে যাচাই করুন।</strong> প্রতিটি ভাষার ট্যাবে গিয়ে পড়ে নিন, তারপর সেভ করুন।
            </span>
          </p>
          {notes.map((n) => (
            <div key={n.lang} className="p-2.5 bg-white border border-stone-200 text-xs rounded-xs space-y-1">
              <p className="font-semibold text-stone-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                {n.lang} <span className="font-normal text-stone-500">({n.engine})</span>
              </p>
              {n.items.length === 0 ? (
                <p className="text-stone-500">AI কোনো সমস্যা পায়নি।</p>
              ) : (
                <ul className="list-disc pl-5 space-y-0.5">
                  {n.items.map((it, i) => (
                    <li key={i} className={it.startsWith('CHECK') ? 'text-amber-800 font-medium' : 'text-stone-700'}>
                      {it}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
