'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, Ban, CheckCircle2, KeyRound, Loader2, RefreshCw, Search, Shield, Trash2, User as UserIcon, Users, X } from 'lucide-react';

type Row = {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  role: 'user' | 'admin';
  created_at?: string;
  last_sign_in_at?: string | null;
  disabled?: boolean;
  post_count?: number;
};

const fmtDate = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString('bn-BD', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

const initials = (name: string) =>
  (name || '?')
    .split(/[\s/]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export const UserManagement: React.FC = () => {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [advanced, setAdvanced] = useState(false);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'admin' | 'user' | 'disabled'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwFor, setPwFor] = useState<Row | null>(null);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [delFor, setDelFor] = useState<Row | null>(null);
  const [delText, setDelText] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const rows = await api.getUsers();
      setUsers(rows as Row[]);
      setAdvanced(api.usersAdvanced);
    } catch (e: any) {
      setNotice({ ok: false, text: e?.message || 'ব্যবহারকারী লোড করা যায়নি।' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const flash = (ok: boolean, text: string) => {
    setNotice({ ok, text });
    window.setTimeout(() => setNotice((n) => (n?.text === text ? null : n)), 5000);
  };

  const run = async (id: string, fn: () => Promise<void>, okText: string, patch?: Partial<Row>) => {
    setBusyId(id);
    try {
      await fn();
      if (patch) setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
      flash(true, okText);
      return true;
    } catch (err: any) {
      flash(false, err?.message || 'কাজটি করা যায়নি।');
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const toggleRole = (u: Row) => {
    const newRole = u.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`"${u.full_name}"-কে ${newRole === 'admin' ? 'অ্যাডমিন' : 'সাধারণ ব্যবহারকারী'} করবেন?`)) return;
    run(u.id, () => api.updateUserRole(u.id, newRole), 'ভূমিকা পরিবর্তন হয়েছে।', { role: newRole });
  };

  const toggleDisabled = (u: Row) => {
    const next = !u.disabled;
    if (next && !window.confirm(`"${u.full_name}"-এর অ্যাকাউন্ট বন্ধ করবেন? তিনি আর লগইন করতে পারবেন না।`)) return;
    run(u.id, () => api.setUserDisabled(u.id, next), next ? 'অ্যাকাউন্ট বন্ধ করা হয়েছে।' : 'অ্যাকাউন্ট আবার চালু হয়েছে।', { disabled: next });
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwFor) return;
    if (pw.length < 8) return flash(false, 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।');
    if (pw !== pw2) return flash(false, 'দুই ঘরের পাসওয়ার্ড মেলেনি।');
    const ok = await run(pwFor.id, () => api.setUserPassword(pwFor.id, pw), `"${pwFor.full_name}"-এর পাসওয়ার্ড পরিবর্তন হয়েছে।`);
    if (ok) {
      setPwFor(null);
      setPw('');
      setPw2('');
    }
  };

  const confirmDelete = async () => {
    if (!delFor) return;
    const target = delFor;
    const ok = await run(target.id, () => api.deleteUser(target.id), `"${target.full_name}"-কে মুছে ফেলা হয়েছে।`);
    if (ok) {
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setDelFor(null);
      setDelText('');
    }
  };

  const stats = useMemo(
    () => ({
      total: users.length,
      admins: users.filter((u) => u.role === 'admin').length,
      disabled: users.filter((u) => u.disabled).length,
    }),
    [users]
  );

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === 'admin' && u.role !== 'admin') return false;
      if (filter === 'user' && u.role !== 'user') return false;
      if (filter === 'disabled' && !u.disabled) return false;
      return !term || `${u.full_name} ${u.email}`.toLowerCase().includes(term);
    });
  }, [users, q, filter]);

  const iconBtn = 'inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
  const lockedTitle = 'অ্যাডমিনকে আগে সাধারণ ব্যবহারকারী করুন';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900">ব্যবহারকারী ব্যবস্থাপনা</h1>
          <p className="text-sm text-stone-500">সকল নিবন্ধিত ব্যবহারকারী — ভূমিকা, অ্যাকাউন্ট চালু/বন্ধ, পাসওয়ার্ড পরিবর্তন ও অপসারণ</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 bg-white text-sm font-semibold text-stone-700 hover:border-emerald-700 hover:text-emerald-800"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> রিফ্রেশ
        </button>
      </div>

      {/* stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'মোট ব্যবহারকারী', value: stats.total, icon: Users, tone: 'from-emerald-600 to-emerald-800' },
          { label: 'অ্যাডমিন', value: stats.admins, icon: Shield, tone: 'from-amber-400 to-amber-600' },
          { label: 'বন্ধ অ্যাকাউন্ট', value: stats.disabled, icon: Ban, tone: 'from-rose-500 to-rose-700' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="bg-white rounded-2xl border border-stone-200 p-3 sm:p-5 flex items-center gap-3 shadow-sm">
            <span className={`hidden sm:flex w-11 h-11 rounded-xl bg-gradient-to-br ${tone} text-white items-center justify-center shrink-0`}>
              <Icon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-2xl font-bold text-stone-900 tabular-nums">{value.toLocaleString('bn-BD')}</p>
              <p className="text-[12.5px] text-stone-500 truncate">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {!advanced && !loading && (
        <div className="flex gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>
            অ্যাকাউন্ট বন্ধ করা, পাসওয়ার্ড পরিবর্তন ও অপসারণের জন্য Supabase SQL Editor-এ{' '}
            <code className="px-1 py-0.5 rounded bg-amber-100 font-mono text-[12.5px]">supabase/migrations/007_user_admin.sql</code> চালান। এখন শুধু ভূমিকা পরিবর্তন করা যাবে।
          </p>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-2 p-3 rounded-xl text-sm ${notice.ok ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' : 'bg-rose-50 text-rose-900 border border-rose-200'}`}
        >
          {notice.ok ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />}
          <span className="flex-1">{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="নাম বা ইমেইল দিয়ে খুঁজুন…"
            className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:border-emerald-700"
          />
        </div>
        <div className="flex gap-1 p-1 rounded-xl bg-stone-100 text-sm overflow-x-auto">
          {(
            [
              ['all', 'সব'],
              ['admin', 'অ্যাডমিন'],
              ['user', 'ব্যবহারকারী'],
              ...(advanced ? [['disabled', 'বন্ধ']] : []),
            ] as [typeof filter, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`px-3.5 py-1.5 rounded-lg font-semibold whitespace-nowrap ${filter === k ? 'bg-white text-emerald-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* list */}
      <div className="bg-white border border-stone-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 flex justify-center text-stone-500">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : shown.length === 0 ? (
          <p className="p-10 text-center text-sm text-stone-500">কোনো ব্যবহারকারী পাওয়া যায়নি।</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {shown.map((u) => {
              const isMe = me?.id === u.id;
              const busy = busyId === u.id;
              const locked = isMe || u.role === 'admin'; // admins must be demoted first
              return (
                <li key={u.id} className={`flex flex-col md:flex-row md:items-center gap-3 md:gap-4 p-4 ${u.disabled ? 'bg-stone-50/80' : ''}`}>
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {u.avatar_url ? (
                      <img src={u.avatar_url} alt="" referrerPolicy="no-referrer" className="w-11 h-11 rounded-full object-cover shrink-0 ring-2 ring-white shadow" />
                    ) : (
                      <span
                        className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-sm font-bold text-white ${
                          u.role === 'admin' ? 'bg-gradient-to-br from-amber-400 to-amber-600' : 'bg-gradient-to-br from-emerald-600 to-emerald-800'
                        } ${u.disabled ? 'grayscale' : ''}`}
                      >
                        {initials(u.full_name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className={`font-semibold truncate ${u.disabled ? 'text-stone-400 line-through' : 'text-stone-900'}`}>
                        {u.full_name}
                        {isMe && <span className="ms-2 text-[11.5px] font-normal text-emerald-700">(আপনি)</span>}
                      </p>
                      <p className="text-[12.5px] text-stone-500 truncate font-mono">{u.email}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11.5px]">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${
                            u.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {u.role === 'admin' ? <Shield className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                          {u.role === 'admin' ? 'অ্যাডমিন' : 'ব্যবহারকারী'}
                        </span>
                        {advanced && (
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${u.disabled ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                            {u.disabled ? 'বন্ধ' : 'সক্রিয়'}
                          </span>
                        )}
                        {advanced && Number(u.post_count) > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-semibold">{Number(u.post_count).toLocaleString('bn-BD')} পোস্ট</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-[12.5px] text-stone-500 md:w-44 shrink-0 grid grid-cols-2 md:grid-cols-1 gap-x-4">
                    <span>যোগদান: {fmtDate(u.created_at)}</span>
                    {advanced && <span>শেষ লগইন: {fmtDate(u.last_sign_in_at)}</span>}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleRole(u)}
                      disabled={isMe || busy}
                      title={u.role === 'admin' ? 'সাধারণ ব্যবহারকারী করুন' : 'অ্যাডমিন করুন'}
                      aria-label={u.role === 'admin' ? 'সাধারণ ব্যবহারকারী করুন' : 'অ্যাডমিন করুন'}
                      className={`${iconBtn} border-amber-200 text-amber-700 hover:bg-amber-50`}
                    >
                      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                    </button>
                    {advanced && (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleDisabled(u)}
                          disabled={locked || busy}
                          title={locked ? lockedTitle : u.disabled ? 'অ্যাকাউন্ট চালু করুন' : 'অ্যাকাউন্ট বন্ধ করুন'}
                          aria-label={u.disabled ? 'অ্যাকাউন্ট চালু করুন' : 'অ্যাকাউন্ট বন্ধ করুন'}
                          className={`${iconBtn} ${u.disabled ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' : 'border-stone-200 text-stone-600 hover:bg-stone-50'}`}
                        >
                          {u.disabled ? <CheckCircle2 className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPwFor(u);
                            setPw('');
                            setPw2('');
                          }}
                          disabled={locked || busy}
                          title={locked ? lockedTitle : 'পাসওয়ার্ড পরিবর্তন'}
                          aria-label="পাসওয়ার্ড পরিবর্তন"
                          className={`${iconBtn} border-sky-200 text-sky-700 hover:bg-sky-50`}
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDelFor(u);
                            setDelText('');
                          }}
                          disabled={locked || busy}
                          title={locked ? lockedTitle : 'ব্যবহারকারী মুছুন'}
                          aria-label="ব্যবহারকারী মুছুন"
                          className={`${iconBtn} border-rose-200 text-rose-600 hover:bg-rose-50`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* change password */}
      {pwFor && (
        <div
          className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setPwFor(null)}
        >
          <form onSubmit={savePassword} className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 anim-pop">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-stone-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-sky-700" /> নতুন পাসওয়ার্ড
              </h3>
              <button type="button" onClick={() => setPwFor(null)} aria-label="Close" className="p-1 rounded-lg hover:bg-stone-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-stone-600">
              <b>{pwFor.full_name}</b> ({pwFor.email})-এর জন্য নতুন পাসওয়ার্ড দিন। তাঁর সব ডিভাইস থেকে লগআউট হয়ে যাবে।
            </p>
            <input
              type="password"
              autoComplete="new-password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)"
              minLength={8}
              maxLength={72}
              required
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-emerald-700"
            />
            <input
              type="password"
              autoComplete="new-password"
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              placeholder="আবার লিখুন"
              required
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-emerald-700"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setPwFor(null)} className="px-4 py-2 rounded-xl text-sm font-semibold text-stone-600 hover:bg-stone-100">
                বাতিল
              </button>
              <button
                type="submit"
                disabled={busyId === pwFor.id}
                className="px-5 py-2 rounded-xl text-sm font-bold bg-emerald-800 text-white hover:bg-emerald-700 disabled:opacity-60 inline-flex items-center gap-2"
              >
                {busyId === pwFor.id && <Loader2 className="w-4 h-4 animate-spin" />} সংরক্ষণ
              </button>
            </div>
          </form>
        </div>
      )}

      {/* delete */}
      {delFor && (
        <div
          className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setDelFor(null)}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 anim-pop">
            <h3 className="font-editorial text-lg font-bold text-rose-700 flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> ব্যবহারকারী স্থায়ীভাবে মুছবেন?
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              <b>{delFor.full_name}</b> ({delFor.email})-এর অ্যাকাউন্ট ও প্রোফাইল স্থায়ীভাবে মুছে যাবে, ফেরত আনা যাবে না।
              {Number(delFor.post_count) > 0
                ? ' এই ব্যবহারকারীর পোস্ট আছে, তাই মোছা যাবে না — অ্যাকাউন্ট বন্ধ করুন।'
                : ' শুধু লগইন বন্ধ করতে চাইলে “অ্যাকাউন্ট বন্ধ” ব্যবহার করুন।'}
            </p>
            <label className="block text-sm text-stone-700">
              নিশ্চিত করতে ইমেইলটি লিখুন:
              <input
                type="text"
                value={delText}
                onChange={(e) => setDelText(e.target.value)}
                placeholder={delFor.email}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 font-mono text-sm focus:outline-none focus:border-rose-500"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDelFor(null)} className="px-4 py-2 rounded-xl text-sm font-semibold text-stone-600 hover:bg-stone-100">
                বাতিল
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={delText.trim().toLowerCase() !== (delFor.email || '').toLowerCase() || busyId === delFor.id}
                className="px-5 py-2 rounded-xl text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-40 inline-flex items-center gap-2"
              >
                {busyId === delFor.id && <Loader2 className="w-4 h-4 animate-spin" />} স্থায়ীভাবে মুছুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
