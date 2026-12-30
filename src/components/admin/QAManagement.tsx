'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Archive, CheckCircle2, EyeOff, Loader2, MapPin, Phone, RefreshCw, Save, Search, Send, Trash2, Undo2, User } from 'lucide-react';
import { api } from '../../lib/api';
import type { QuestionRow, QuestionStatus } from '../../types/database';

type Tab = QuestionStatus | 'all';

const TABS: { id: Tab; label: string }[] = [
  { id: 'pending', label: 'অপেক্ষমাণ' },
  { id: 'published', label: 'প্রকাশিত' },
  { id: 'archived', label: 'আর্কাইভ' },
  { id: 'all', label: 'সব' },
];

const STATUS_BADGE: Record<QuestionStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  archived: 'bg-stone-100 text-stone-600 border-stone-200',
};
const STATUS_LABEL: Record<QuestionStatus, string> = { pending: 'অপেক্ষমাণ', published: 'প্রকাশিত', archived: 'আর্কাইভ' };
const LANG_LABEL = { bn: 'বাংলা', ar: 'العربية', en: 'English' } as const;

const fmtDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('bn-BD', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso)) : '';

const QuestionCard: React.FC<{
  q: QuestionRow;
  onChange: (q: QuestionRow) => void;
  onDelete: (id: string) => void;
}> = ({ q, onChange, onDelete }) => {
  const [question, setQuestion] = useState(q.question);
  const [answer, setAnswer] = useState(q.answer || '');
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const dirty = question !== q.question || answer !== (q.answer || '');

  useEffect(() => {
    setQuestion(q.question);
    setAnswer(q.answer || '');
  }, [q.question, q.answer]);

  const run = async (label: string, patch: Parameters<typeof api.updateQuestion>[1], okText: string) => {
    setBusy(label);
    setMsg(null);
    try {
      const saved = await api.updateQuestion(q.id, { question: question.trim(), answer: answer.trim() || null, ...patch });
      onChange(saved);
      setMsg({ ok: true, text: okText });
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || 'সংরক্ষণ করা যায়নি।' });
    } finally {
      setBusy(null);
    }
  };

  const publish = () => {
    if (question.trim().length < 10) return setMsg({ ok: false, text: 'প্রশ্নটি অন্তত ১০ অক্ষরের হতে হবে।' });
    if (!answer.trim()) return setMsg({ ok: false, text: 'প্রকাশের আগে জওয়াব লিখুন।' });
    run('publish', { status: 'published' }, q.status === 'published' ? 'হালনাগাদ হয়েছে — সাইটে দেখা যাচ্ছে।' : 'প্রকাশিত হয়েছে — সাইটে দেখা যাচ্ছে।');
  };

  const btn = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors disabled:opacity-50';

  return (
    <article className="bg-white border border-stone-200 rounded-md shadow-2xs overflow-hidden anim-fade-up">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 bg-stone-50 border-b border-stone-200 text-xs text-stone-600">
        <span className="flex items-center gap-1.5 font-semibold text-stone-900">
          <User className="w-3.5 h-3.5 text-stone-400" />
          {q.name}
          {q.hide_name && (
            <span title="প্রশ্নকারী নাম প্রকাশ করতে চাননি" className="inline-flex items-center gap-0.5 text-[11.5px] font-medium text-stone-500 border border-stone-200 rounded px-1">
              <EyeOff className="w-3 h-3" /> নাম গোপন
            </span>
          )}
        </span>
        <a href={`tel:${q.phone}`} className="flex items-center gap-1 hover:text-emerald-800" dir="ltr">
          <Phone className="w-3.5 h-3.5 text-stone-400" />
          {q.phone}
        </a>
        <span className="flex items-center gap-1 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
          <span className="truncate max-w-[18rem]" title={q.address}>
            {q.address}
          </span>
        </span>
        <span className="ms-auto flex items-center gap-2">
          <span className="text-stone-400">{LANG_LABEL[q.language] || q.language}</span>
          <span className="text-stone-400">{fmtDate(q.created_at)}</span>
          <span className={`px-2 py-0.5 rounded border text-[12.5px] font-semibold ${STATUS_BADGE[q.status]}`}>{STATUS_LABEL[q.status]}</span>
        </span>
      </header>

      <div className="p-4 space-y-4">
        <label className="block">
          <span className="text-[12.5px] uppercase tracking-wider font-semibold text-emerald-800">সুওয়াল (প্রয়োজনে বানান/ভাষা ঠিক করে দিন)</span>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
            dir="auto"
            maxLength={5000}
            className="mt-1 w-full px-3 py-2 text-sm border border-stone-200 rounded-md focus:outline-none focus:border-emerald-700 leading-relaxed"
          />
        </label>
        <label className="block">
          <span className="text-[12.5px] uppercase tracking-wider font-semibold text-amber-700">জওয়াব</span>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={answer ? 8 : 5}
            dir="auto"
            placeholder="এখানে জওয়াব লিখুন বা পেস্ট করুন…"
            className="mt-1 w-full px-3 py-2 text-sm border border-stone-200 rounded-md focus:outline-none focus:border-emerald-700 leading-relaxed"
          />
          <span className="text-[12.5px] text-stone-400">
            ফরম্যাটিং প্রবন্ধের মতোই: খালি লাইনে নতুন অনুচ্ছেদ, <code>## শিরোনাম</code>, <code>- তালিকা</code>, <code>**গাঢ়**</code>, <code>&gt; উদ্ধৃতি</code>
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button type="button" onClick={publish} disabled={!!busy} className={`${btn} bg-emerald-900 text-white hover:bg-emerald-800`}>
            {busy === 'publish' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            {q.status === 'published' ? 'হালনাগাদ করুন' : 'প্রকাশ করুন'}
          </button>
          <button
            type="button"
            onClick={() => run('save', {}, 'সংরক্ষিত হয়েছে।')}
            disabled={!!busy || !dirty}
            className={`${btn} border border-stone-200 text-stone-700 hover:bg-stone-50`}
          >
            {busy === 'save' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            খসড়া সংরক্ষণ
          </button>
          {q.status === 'published' && (
            <button
              type="button"
              onClick={() => run('unpublish', { status: 'pending' }, 'অপ্রকাশিত করা হয়েছে।')}
              disabled={!!busy}
              className={`${btn} border border-stone-200 text-stone-700 hover:bg-stone-50`}
            >
              <Undo2 className="w-3.5 h-3.5" /> অপ্রকাশিত করুন
            </button>
          )}
          {q.status !== 'archived' ? (
            <button
              type="button"
              onClick={() => run('archive', { status: 'archived' }, 'আর্কাইভ করা হয়েছে।')}
              disabled={!!busy}
              className={`${btn} border border-stone-200 text-stone-600 hover:bg-stone-50`}
            >
              <Archive className="w-3.5 h-3.5" /> আর্কাইভ
            </button>
          ) : (
            <button
              type="button"
              onClick={() => run('restore', { status: 'pending' }, 'অপেক্ষমাণ তালিকায় ফেরত এসেছে।')}
              disabled={!!busy}
              className={`${btn} border border-stone-200 text-stone-600 hover:bg-stone-50`}
            >
              <Undo2 className="w-3.5 h-3.5" /> ফেরত আনুন
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(q.id)}
            disabled={!!busy}
            className={`${btn} ms-auto text-rose-700 hover:bg-rose-50`}
          >
            <Trash2 className="w-3.5 h-3.5" /> মুছুন
          </button>
        </div>
        {msg && (
          <p className={`text-xs flex items-center gap-1 ${msg.ok ? 'text-emerald-800' : 'text-rose-700'}`} role="status">
            {msg.ok && <CheckCircle2 className="w-3.5 h-3.5" />}
            {msg.text}
          </p>
        )}
        {q.status === 'published' && q.published_at && <p className="text-[12.5px] text-stone-400">প্রকাশিত: {fmtDate(q.published_at)}</p>}
      </div>
    </article>
  );
};

export const QAManagement: React.FC = () => {
  const [rows, setRows] = useState<QuestionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('pending');
  const [q, setQ] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setRows(await api.getAdminQuestions());
    } catch (e: any) {
      setError(e?.message === 'QA_TABLE_MISSING' ? 'missing' : e?.message || 'লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { pending: 0, published: 0, archived: 0, all: rows.length };
    rows.forEach((r) => (c[r.status] += 1));
    return c;
  }, [rows]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows
      .filter((r) => tab === 'all' || r.status === tab)
      .filter((r) => !needle || [r.name, r.phone, r.address, r.question, r.answer || ''].join(' ').toLowerCase().includes(needle));
  }, [rows, tab, q]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('এই সুওয়ালটি স্থায়ীভাবে মুছে ফেলতে চান? এটি আর ফেরত আনা যাবে না।')) return;
    try {
      await api.deleteQuestion(id);
      setRows((cur) => cur.filter((r) => r.id !== id));
    } catch (e: any) {
      alert(e?.message || 'মুছে ফেলা যায়নি।');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-stone-200 pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl font-bold text-stone-900">সুওয়াল-জওয়াব (Q&amp;A)</h1>
          <p className="text-xs text-stone-500 font-sans">
            পাঠকদের পাঠানো প্রশ্নের জওয়াব লিখে প্রকাশ করুন। মোবাইল নম্বর ও ঠিকানা শুধু অ্যাডমিনরা দেখতে পান।
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-200 rounded-md hover:bg-stone-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> রিফ্রেশ
        </button>
      </div>

      {error === 'missing' ? (
        <div className="p-5 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-900 space-y-2">
          <p className="font-semibold">ডাটাবেসে এখনো সুওয়াল-জওয়াবের টেবিল তৈরি হয়নি।</p>
          <p>
            Supabase ড্যাশবোর্ড → SQL Editor-এ <code className="bg-white px-1 rounded">supabase/migrations/006_questions_qa.sql</code> ফাইলের
            সম্পূর্ণ লেখা পেস্ট করে Run করুন, তারপর এই পাতা রিফ্রেশ করুন।
          </p>
        </div>
      ) : error ? (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-md text-sm text-rose-800">{error}</div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                    tab === t.id ? 'bg-emerald-950 text-white border-emerald-950' : 'bg-white text-stone-600 border-stone-200 hover:border-emerald-800'
                  }`}
                >
                  {t.label} <span className="opacity-70">({counts[t.id]})</span>
                </button>
              ))}
            </div>
            <label className="relative block sm:w-64">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="নাম, নম্বর বা প্রশ্ন খুঁজুন…"
                className="w-full ps-8 pe-3 py-1.5 text-xs border border-stone-200 rounded-md bg-white focus:outline-none focus:border-emerald-700"
              />
            </label>
          </div>

          {loading ? (
            <div className="py-16 flex justify-center text-stone-400">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : list.length === 0 ? (
            <p className="py-16 text-center text-sm text-stone-500 bg-white border border-dashed border-stone-300 rounded-md">
              {tab === 'pending' ? 'নতুন কোনো সুওয়াল নেই।' : 'এই তালিকায় কিছু নেই।'}
            </p>
          ) : (
            <div className="space-y-4">
              {list.map((r) => (
                <QuestionCard
                  key={r.id}
                  q={r}
                  onChange={(saved) => setRows((cur) => cur.map((x) => (x.id === saved.id ? saved : x)))}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
