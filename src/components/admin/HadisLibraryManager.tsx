'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CalendarCheck, Eye, EyeOff, Loader2, Pencil, Pin, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import {
  HADIS_LANGS,
  hasHadisContent,
  inLang,
  pickTodayHadis,
  type HadisItem,
  type HadisToday,
  type LangText,
} from '../../lib/hadisLibrary';
import type { Language } from '../../lib/translations';

const LANG_LABEL: Record<Language, string> = { bn: 'বাংলা', en: 'English', ar: 'العربية' };

type Draft = Omit<HadisItem, 'id'> & { id: number | null };
const EMPTY: Draft = { id: null, arabic: '', text: {}, narrator: {}, source: {}, topic: {}, sort_order: 0, is_published: true };

const input = 'w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10';

/** Admin → হাদীছ শরীফ সংকলন: add / edit / delete the hadis library and choose which one the home page shows today. */
export const HadisLibraryManager: React.FC = () => {
  const [items, setItems] = useState<HadisItem[]>([]);
  const [fromDb, setFromDb] = useState(true);
  const [today, setToday] = useState<HadisToday>({ hadith_id: null });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);

  const load = async () => {
    const [list, t] = await Promise.all([api.getHadiths(), api.getHadisToday()]);
    setItems(list.items);
    setFromDb(list.fromDb);
    setToday(t);
  };

  useEffect(() => {
    load()
      .catch((e) => setMsg({ ok: false, text: e?.message || 'লোড করা যায়নি' }))
      .finally(() => setLoading(false));
  }, []);

  const flash = (ok: boolean, text: string) => {
    setMsg({ ok, text });
    window.setTimeout(() => setMsg((m) => (m?.text === text ? null : m)), 5000);
  };

  const shownToday = useMemo(() => pickTodayHadis(items, today), [items, today]);
  const pinned = today.hadith_id != null && shownToday?.id === today.hadith_id;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((h) =>
      [h.arabic, ...HADIS_LANGS.flatMap((l) => [h.text[l], h.narrator[l], h.source[l], h.topic[l]])]
        .filter(Boolean)
        .some((s) => s!.toLowerCase().includes(q)),
    );
  }, [items, query]);

  const setTodayTo = async (id: number | null) => {
    setBusy(`today-${id}`);
    try {
      await api.setHadisToday(id);
      setToday({ hadith_id: id });
      flash(true, id ? 'হোমপেজে আজ এই হাদীছ শরীফটি দেখাবে।' : 'স্বয়ংক্রিয় মোড চালু — প্রতিদিন নিজে থেকে একটি হাদীছ শরীফ দেখাবে।');
    } catch (e: any) {
      flash(false, e?.message || 'সংরক্ষণ করা যায়নি');
    } finally {
      setBusy(null);
    }
  };

  const remove = async (h: HadisItem) => {
    const label = inLang(h.text, 'bn').value || h.arabic;
    if (!window.confirm(`এই হাদীছ শরীফটি স্থায়ীভাবে মুছে ফেলবেন?\n\n“${label.slice(0, 120)}”`)) return;
    setBusy(`del-${h.id}`);
    try {
      await api.deleteHadith(h.id);
      if (today.hadith_id === h.id) {
        await api.setHadisToday(null);
        setToday({ hadith_id: null });
      }
      setItems((xs) => xs.filter((x) => x.id !== h.id));
      flash(true, 'মুছে ফেলা হয়েছে।');
    } catch (e: any) {
      flash(false, e?.message || 'মুছে ফেলা যায়নি');
    } finally {
      setBusy(null);
    }
  };

  const save = async (d: Draft) => {
    setBusy('save');
    try {
      const saved = await api.saveHadith(d);
      setItems((xs) => {
        const next = d.id ? xs.map((x) => (x.id === saved.id ? saved : x)) : [...xs, saved];
        return next.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      });
      setDraft(null);
      flash(true, d.id ? 'হাদীছ শরীফ হালনাগাদ হয়েছে।' : 'নতুন হাদীছ শরীফ যোগ হয়েছে।');
    } catch (e: any) {
      flash(false, e?.message || 'সংরক্ষণ করা যায়নি');
    } finally {
      setBusy(null);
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
          <h1 className="font-editorial text-2xl font-bold text-stone-900">হাদীছ শরীফ সংকলন</h1>
          <p className="text-sm text-stone-500 mt-1">
            এখানের হাদীছ শরীফগুলোই “হাদীছ শরীফ” পাতায় দেখায়। কোনটি হোমপেজের “আজকের হাদীছ শরীফ”-এ দেখাবে তা এখান থেকে ঠিক করুন।
          </p>
        </div>
        <button
          type="button"
          disabled={!fromDb}
          onClick={() => setDraft({ ...EMPTY, sort_order: (items[items.length - 1]?.sort_order ?? 0) + 10 })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-50 shadow-sm"
        >
          <Plus className="w-4 h-4" /> নতুন হাদীছ শরীফ
        </button>
      </div>

      {!fromDb && (
        <div className="flex gap-3 p-4 rounded-2xl border border-amber-200 bg-amber-50 text-amber-900 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>
            হাদীছ শরীফ এখনও ডাটাবেজে নেই, তাই নিচে ওয়েবসাইটে বিল্ট-ইন তালিকা দেখানো হচ্ছে (সম্পাদনা করা যাবে না)। Supabase → SQL Editor-এ{' '}
            <code className="px-1 rounded bg-amber-100">supabase/migrations/008_hadis_library_and_auth.sql</code> চালান, তারপর এই পাতা রিফ্রেশ করুন।
          </p>
        </div>
      )}

      {msg && (
        <div className={`p-3 rounded-xl text-sm border ${msg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-800'}`}>
          {msg.text}
        </div>
      )}

      {/* today's pick */}
      <section className="rounded-2xl bg-gradient-to-br from-emerald-900 to-emerald-950 text-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300">
            <CalendarCheck className="w-4 h-4" /> হোমপেজে আজকের হাদীছ শরীফ
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-emerald-50 text-[12px] font-normal">
              {pinned ? 'আপনি নির্বাচন করেছেন' : 'স্বয়ংক্রিয় — প্রতিদিন বদলায়'}
            </span>
          </span>
          {today.hadith_id != null && fromDb && (
            <button
              type="button"
              onClick={() => setTodayTo(null)}
              disabled={busy !== null}
              className="inline-flex items-center gap-1.5 text-[13px] px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> স্বয়ংক্রিয় মোডে ফিরুন
            </button>
          )}
        </div>
        {shownToday ? (
          <div className="space-y-2">
            {shownToday.arabic && (
              <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-loose text-amber-50">
                {shownToday.arabic}
              </p>
            )}
            {inLang(shownToday.text, 'bn').value && <p className="text-emerald-50">“{inLang(shownToday.text, 'bn').value}”</p>}
            <p className="text-[13px] text-emerald-100/70">
              {[inLang(shownToday.narrator, 'bn').value, inLang(shownToday.source, 'bn').value].filter(Boolean).join(' · ')}
            </p>
          </div>
        ) : (
          <p className="text-emerald-100/80 text-sm">কোনো প্রকাশিত হাদীছ শরীফ নেই — নতুন হাদীছ শরীফ যোগ করুন।</p>
        )}
      </section>

      {/* list */}
      <section className="rounded-2xl bg-white border border-stone-200 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-stone-100">
          <p className="text-sm font-semibold text-stone-800">
            মোট {items.length.toLocaleString('bn-BD')}টি হাদীছ শরীফ
          </p>
          <label className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="খুঁজুন…" className={`${input} ps-9`} />
          </label>
        </div>
        <ul className="divide-y divide-stone-100">
          {filtered.map((h) => {
            const isToday = shownToday?.id === h.id;
            const bn = inLang(h.text, 'bn').value;
            return (
              <li key={h.id} className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-start gap-3 ${isToday ? 'bg-emerald-50/60' : ''}`}>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-[12px]">
                    {inLang(h.topic, 'bn').value && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">{inLang(h.topic, 'bn').value}</span>
                    )}
                    {isToday && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-700 text-white inline-flex items-center gap-1">
                        <CalendarCheck className="w-3 h-3" /> আজকের হাদীছ শরীফ
                      </span>
                    )}
                    {!h.is_published && (
                      <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 inline-flex items-center gap-1">
                        <EyeOff className="w-3 h-3" /> লুকানো
                      </span>
                    )}
                  </div>
                  {h.arabic && (
                    <p dir="rtl" lang="ar" className="font-arabic text-lg leading-loose text-emerald-950 line-clamp-2">
                      {h.arabic}
                    </p>
                  )}
                  {bn && <p className="text-[15px] text-stone-800 line-clamp-2">{bn}</p>}
                  <p className="text-[12.5px] text-stone-500">
                    {[inLang(h.narrator, 'bn').value, inLang(h.source, 'bn').value].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {fromDb && (
                  <div className="flex flex-wrap md:flex-nowrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setTodayTo(h.id)}
                      disabled={busy !== null || (pinned && isToday) || !h.is_published}
                      title={h.is_published ? 'হোমপেজে আজ এটি দেখাও' : 'লুকানো হাদীছ শরীফ হোমপেজে দেখানো যায় না'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium border border-emerald-200 text-emerald-800 hover:bg-emerald-50 disabled:opacity-40"
                    >
                      {busy === `today-${h.id}` ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Pin className="w-3.5 h-3.5" />}
                      আজকের জন্য
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...h })}
                      disabled={busy !== null}
                      aria-label="সম্পাদনা"
                      className="p-2 rounded-lg text-stone-600 hover:bg-stone-100 disabled:opacity-40"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(h)}
                      disabled={busy !== null}
                      aria-label="মুছুন"
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-40"
                    >
                      {busy === `del-${h.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
          {!filtered.length && <li className="p-10 text-center text-sm text-stone-500">কিছু পাওয়া যায়নি।</li>}
        </ul>
      </section>

      {draft && <HadisForm draft={draft} saving={busy === 'save'} onCancel={() => setDraft(null)} onSave={save} />}
    </div>
  );
};

const HadisForm: React.FC<{ draft: Draft; saving: boolean; onCancel: () => void; onSave: (d: Draft) => void }> = ({
  draft,
  saving,
  onCancel,
  onSave,
}) => {
  const [d, setD] = useState<Draft>(draft);
  const [tab, setTab] = useState<Language>('bn');
  const [err, setErr] = useState('');

  const setLang = (field: 'text' | 'narrator' | 'source' | 'topic', v: string) =>
    setD((x) => ({ ...x, [field]: { ...(x[field] as LangText), [tab]: v } }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasHadisContent({ ...d, id: 0 })) {
      setErr('আরবি মূলপাঠ অথবা অন্তত একটি ভাষার অনুবাদ দিন।');
      return;
    }
    setErr('');
    onSave(d);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6 bg-stone-950/40 backdrop-blur-xs overflow-y-auto">
      <form onSubmit={submit} className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl my-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <h2 className="font-editorial text-xl font-bold text-stone-900">{d.id ? 'হাদীছ শরীফ সম্পাদনা' : 'নতুন হাদীছ শরীফ'}</h2>
          <button type="button" onClick={onCancel} aria-label="বন্ধ করুন" className="p-2 rounded-lg hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <label className="block">
            <span className="text-[13px] font-semibold text-stone-700">আরবি মূলপাঠ</span>
            <textarea
              value={d.arabic}
              onChange={(e) => setD((x) => ({ ...x, arabic: e.target.value }))}
              rows={3}
              dir="rtl"
              lang="ar"
              maxLength={4000}
              className={`${input} mt-1 font-arabic text-xl leading-loose`}
            />
          </label>

          <div>
            <div className="flex gap-1 border-b border-stone-200">
              {HADIS_LANGS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setTab(l)}
                  className={`px-3 py-2 text-[13px] font-semibold border-b-2 -mb-px transition-colors ${
                    tab === l ? 'border-emerald-800 text-emerald-900' : 'border-transparent text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {LANG_LABEL[l]}
                  {d.text[l] && <span className="ms-1 inline-block w-1.5 h-1.5 rounded-full bg-emerald-600 align-middle" />}
                </button>
              ))}
            </div>
            <p className="text-[12.5px] text-stone-400 mt-2">যে ভাষা খালি থাকবে, সেই ভাষার পাঠক অন্য ভাষার অনুবাদটি দেখবেন।</p>
            <div className="space-y-3 mt-3" dir={tab === 'ar' ? 'rtl' : 'ltr'}>
              <label className="block">
                <span className="text-[13px] font-semibold text-stone-700">অনুবাদ / হাদীছ শরীফের পাঠ</span>
                <textarea value={d.text[tab] || ''} onChange={(e) => setLang('text', e.target.value)} rows={3} maxLength={4000} className={`${input} mt-1`} />
              </label>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[13px] font-semibold text-stone-700">বর্ণনাকারী</span>
                  <input value={d.narrator[tab] || ''} onChange={(e) => setLang('narrator', e.target.value)} maxLength={300} className={`${input} mt-1`} />
                </label>
                <label className="block">
                  <span className="text-[13px] font-semibold text-stone-700">সূত্র (গ্রন্থ ও নম্বর)</span>
                  <input value={d.source[tab] || ''} onChange={(e) => setLang('source', e.target.value)} maxLength={300} className={`${input} mt-1`} />
                </label>
              </div>
              <label className="block">
                <span className="text-[13px] font-semibold text-stone-700">বিষয়</span>
                <input value={d.topic[tab] || ''} onChange={(e) => setLang('topic', e.target.value)} maxLength={100} className={`${input} mt-1`} />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <label className="flex items-center gap-2 text-sm">
              <span className="text-[13px] font-semibold text-stone-700">ক্রম</span>
              <input
                type="number"
                value={d.sort_order}
                onChange={(e) => setD((x) => ({ ...x, sort_order: Number(e.target.value) || 0 }))}
                className={`${input} w-24`}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-stone-800 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={d.is_published}
                onChange={(e) => setD((x) => ({ ...x, is_published: e.target.checked }))}
                className="w-4 h-4 accent-emerald-800"
              />
              {d.is_published ? <Eye className="w-4 h-4 text-emerald-700" /> : <EyeOff className="w-4 h-4 text-stone-400" />}
              ওয়েবসাইটে দেখাও
            </label>
          </div>

          {err && <p className="text-sm text-red-700">{err}</p>}
        </div>

        <div className="flex justify-end gap-2 px-5 py-4 border-t border-stone-100 bg-stone-50/60 rounded-b-2xl">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-sm text-stone-700 hover:bg-stone-100">
            বাতিল
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            সংরক্ষণ করুন
          </button>
        </div>
      </form>
    </div>
  );
};
