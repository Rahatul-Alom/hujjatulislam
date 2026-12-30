'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Loader2, RotateCcw, Save } from 'lucide-react';
import { api } from '../../lib/api';
import { ABOUT_LANGS, ABOUT_SETTING_KEY, DEFAULT_ABOUT, normalizeAbout, type AboutLang, type AboutSetting } from '../../lib/aboutPage';
import { renderPostContent } from '../../lib/postContent';
import type { Language } from '../../lib/translations';

const LANG_LABEL: Record<Language, string> = { bn: 'বাংলা', en: 'English', ar: 'العربية' };
const EMPTY: AboutLang = { title: '', body: '' };

const input = 'w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10';

/** Admin → আমাদের সম্পর্কে: write / edit the About page in each language. */
export const AboutPageEditor: React.FC = () => {
  const [value, setValue] = useState<AboutSetting>(DEFAULT_ABOUT);
  const [tab, setTab] = useState<Language>('bn');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api
      .getSiteSetting(ABOUT_SETTING_KEY)
      .then((v) => setValue(normalizeAbout(v) || DEFAULT_ABOUT))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cur = value.tr[tab] || EMPTY;
  const set = (k: keyof AboutLang, v: string) => setValue((x) => ({ ...x, tr: { ...x.tr, [tab]: { ...(x.tr[tab] || EMPTY), [k]: v } } }));
  const preview = useMemo(() => renderPostContent(cur.body), [cur.body]);

  const save = async () => {
    const clean = normalizeAbout({ ...value, updated_at: new Date().toISOString() });
    if (!clean) {
      setMsg({ ok: false, text: 'অন্তত একটি ভাষায় লেখা দিন।' });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      await api.saveSiteSettings({ [ABOUT_SETTING_KEY]: clean });
      setValue(clean);
      setMsg({ ok: true, text: 'সংরক্ষিত হয়েছে — “আমাদের সম্পর্কে” পাতায় এখনই দেখা যাবে।' });
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || 'সংরক্ষণ করা যায়নি' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center text-stone-400">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl font-bold text-stone-900">আমাদের সম্পর্কে</h1>
          <p className="text-sm text-stone-500 mt-1">ওয়েবসাইটের “আমাদের সম্পর্কে” পাতার লেখা। যে ভাষা খালি থাকবে, সেই ভাষার পাঠক অন্য ভাষার লেখাটি দেখবেন।</p>
        </div>
        <div className="flex gap-2">
          <a
            href="/bn/about"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-700 hover:bg-stone-50"
          >
            <ExternalLink className="w-4 h-4" /> পাতাটি দেখুন
          </a>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60 shadow-sm"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            সংরক্ষণ করুন
          </button>
        </div>
      </div>

      {msg && (
        <div className={`p-3 rounded-xl text-sm border ${msg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-800'}`}>
          {msg.text}
        </div>
      )}

      <div className="flex gap-1 border-b border-stone-200">
        {ABOUT_LANGS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setTab(l)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px transition-colors ${
              tab === l ? 'border-emerald-800 text-emerald-900' : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            {LANG_LABEL[l]}
            {value.tr[l]?.body && <span className="ms-1.5 inline-block w-1.5 h-1.5 rounded-full bg-emerald-600 align-middle" />}
          </button>
        ))}
      </div>

      <div className="grid xl:grid-cols-2 gap-6 items-start">
        <div className="rounded-2xl bg-white border border-stone-200 shadow-sm p-5 space-y-4" dir={tab === 'ar' ? 'rtl' : 'ltr'}>
          <label className="block">
            <span className="text-[13px] font-semibold text-stone-700">শিরোনাম</span>
            <input value={cur.title} onChange={(e) => set('title', e.target.value)} maxLength={200} className={`${input} mt-1 text-base`} />
          </label>
          <label className="block">
            <span className="text-[13px] font-semibold text-stone-700">লেখা</span>
            <textarea value={cur.body} onChange={(e) => set('body', e.target.value)} rows={18} maxLength={60000} className={`${input} mt-1 leading-relaxed`} />
          </label>
          <p className="text-[12.5px] text-stone-500 leading-relaxed" dir="ltr">
            লেখার নিয়ম (প্রবন্ধের মতোই): <code>## শিরোনাম</code> · <code>**মোটা**</code> · <code>*বাঁকা*</code> · <code>&gt; উদ্ধৃতি</code> ·{' '}
            <code>- তালিকা</code> · <code>1. ক্রমিক তালিকা</code> · অনুচ্ছেদের মাঝে একটি ফাঁকা লাইন দিন।
          </p>
          {value.tr[tab] && tab !== 'bn' && (
            <button
              type="button"
              onClick={() => setValue((x) => {
                const tr = { ...x.tr };
                delete tr[tab];
                return { ...x, tr };
              })}
              className="inline-flex items-center gap-1.5 text-[13px] text-stone-600 hover:text-red-700"
            >
              <RotateCcw className="w-3.5 h-3.5" /> এই ভাষার লেখা মুছে দিন
            </button>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 shadow-sm p-6 sm:p-8">
          <p className="text-[12px] font-semibold text-stone-400 mb-4">প্রিভিউ</p>
          <h2 lang={tab} dir="auto" className="font-editorial text-3xl font-bold text-stone-900 mb-5">
            {cur.title || '—'}
          </h2>
          <div lang={tab} className="prose-reading text-stone-700 space-y-5 leading-relaxed">
            {preview}
          </div>
        </div>
      </div>
    </div>
  );
};
