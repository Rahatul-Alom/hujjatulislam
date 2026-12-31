'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Bot, Send, KeyRound, Check, Trash2, Loader2, AlertTriangle, Search, FlaskConical, XCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { AI_PROVIDERS, AI_SETTING_KEY, DEFAULT_AI_MODELS, normalizeAiSetting, type AiAssistantSetting, type AiProvider } from '../../lib/aiSetting';

const PROVIDER_INFO: Record<AiProvider, { name: string; secret: string; where: string; whereUrl: string }> = {
  claude: { name: 'Claude (Anthropic)', secret: 'anthropic_api_key', where: 'console.anthropic.com', whereUrl: 'https://console.anthropic.com/settings/keys' },
  openai: { name: 'ChatGPT (OpenAI)', secret: 'openai_api_key', where: 'platform.openai.com', whereUrl: 'https://platform.openai.com/api-keys' },
  gemini: { name: 'Gemini (Google)', secret: 'gemini_api_key', where: 'aistudio.google.com', whereUrl: 'https://aistudio.google.com/apikey' },
};

type Status = Record<string, { hint: string; updated_at: string }>;

const inputCls = 'w-full px-3 py-2 border border-stone-200 rounded-md text-sm focus:outline-none focus:border-emerald-800 bg-white';
const btnCls = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors disabled:opacity-50';

/** One write-only secret: shows whether it is set (last 4 characters), never the value. */
const SecretField: React.FC<{
  label: string;
  secretKey: string;
  status: Status;
  placeholder?: string;
  onChanged: () => void;
}> = ({ label, secretKey, status, placeholder, onChanged }) => {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const cur = status[secretKey];

  const save = async (v: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await api.setSecret(secretKey, v);
      setValue('');
      setMsg({ ok: true, text: v ? 'সংরক্ষিত হয়েছে' : 'মুছে ফেলা হয়েছে' });
      onChanged();
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || 'সংরক্ষণ করা যায়নি' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[13px] font-medium text-stone-700">{label}</label>
        <span className={`text-[11.5px] font-semibold ${cur ? 'text-emerald-800' : 'text-stone-400'}`}>
          {cur ? `সেট করা আছে (${cur.hint})` : 'সেট করা নেই'}
        </span>
      </div>
      <div className="flex gap-2">
        <input
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={cur ? 'নতুন মান দিয়ে বদলাতে লিখুন' : placeholder || 'এখানে পেস্ট করুন'}
          className={inputCls}
        />
        <button type="button" disabled={busy || !value.trim()} onClick={() => save(value.trim())} className={`${btnCls} bg-emerald-900 hover:bg-emerald-800 text-white shrink-0`}>
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} সংরক্ষণ
        </button>
        {cur && (
          <button
            type="button"
            disabled={busy}
            onClick={() => confirm(`${label} মুছে ফেলবেন?`) && save('')}
            className={`${btnCls} border border-stone-200 text-rose-700 hover:bg-rose-50 shrink-0`}
            title="মুছুন"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {msg && <p className={`text-[12px] ${msg.ok ? 'text-emerald-800' : 'text-rose-700'}`}>{msg.text}</p>}
    </div>
  );
};

export const AiTelegramSettings: React.FC = () => {
  const [status, setStatus] = useState<Status>({});
  const [loadErr, setLoadErr] = useState('');
  const [setting, setSetting] = useState<AiAssistantSetting>(normalizeAiSetting(null));
  const [savingAi, setSavingAi] = useState(false);
  const [aiSaved, setAiSaved] = useState(false);
  const [server, setServer] = useState<{ ai: boolean; store: boolean } | null>(null);

  const [testing, setTesting] = useState(false);
  const [testRes, setTestRes] = useState<{ provider: AiProvider; model: string; ok: boolean; message: string }[] | null>(null);
  const [testErr, setTestErr] = useState('');

  /** Ask every AI that has a key and show its exact answer or error. */
  const testAi = async () => {
    setTesting(true);
    setTestRes(null);
    setTestErr('');
    try {
      const { data } = await supabase.auth.getSession();
      const res = await fetch('/api/chat/test', { method: 'POST', headers: { Authorization: `Bearer ${data.session?.access_token || ''}` } });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j?.error || `HTTP ${res.status}`);
      if (!j.results?.length) setTestErr(j.store ? 'কোনো AI-এর কী সংরক্ষণ করা নেই।' : 'সার্ভার কী পড়তে পারছে না (SUPABASE_SERVICE_ROLE_KEY নেই)।');
      setTestRes(j.results || []);
    } catch (e: any) {
      setTestErr(e?.message || 'পরীক্ষা করা যায়নি');
    } finally {
      setTesting(false);
    }
  };

  const [tgBusy, setTgBusy] = useState('');
  const [tgMsg, setTgMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [chats, setChats] = useState<{ id: string; title: string }[]>([]);

  const refresh = useCallback(() => {
    api.getSecretStatus().then(setStatus).catch((e) => setLoadErr(e?.message || 'error'));
  }, []);

  useEffect(() => {
    refresh();
    api.getSiteSetting(AI_SETTING_KEY).then((v) => setSetting(normalizeAiSetting(v)));
    fetch('/api/chat').then((r) => r.json()).then(setServer).catch(() => {});
  }, [refresh]);

  const saveAi = async () => {
    setSavingAi(true);
    try {
      await api.saveSiteSettings({ [AI_SETTING_KEY]: setting });
      setAiSaved(true);
      setTimeout(() => setAiSaved(false), 2000);
    } catch (e: any) {
      alert(e?.message || 'সংরক্ষণ করা যায়নি');
    } finally {
      setSavingAi(false);
    }
  };

  const tg = async (method: 'getMe' | 'getUpdates' | 'test') => {
    setTgBusy(method);
    setTgMsg(null);
    try {
      const res = await api.telegramCall(method);
      if (!res) {
        setTgMsg({ ok: false, text: method === 'test' ? 'আগে বট টোকেন ও চ্যাট আইডি দুটোই সংরক্ষণ করুন।' : 'আগে বট টোকেন সংরক্ষণ করুন।' });
        return;
      }
      if (res.error || !res.body?.ok) {
        const desc = res.body?.description || res.error || `HTTP ${res.status}`;
        setTgMsg({ ok: false, text: `টেলিগ্রাম উত্তর দিয়েছে: ${desc}` });
        return;
      }
      if (method === 'getMe') {
        setTgMsg({ ok: true, text: `বট ঠিক আছে: @${res.body.result?.username}` });
      } else if (method === 'test') {
        setTgMsg({ ok: true, text: 'টেস্ট মেসেজ পাঠানো হয়েছে। আপনার টেলিগ্রামে দেখুন।' });
      } else {
        const found = new Map<string, string>();
        for (const u of res.body.result || []) {
          const c = u.message?.chat || u.channel_post?.chat || u.my_chat_member?.chat;
          if (c?.id != null) found.set(String(c.id), c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || c.username || String(c.id));
        }
        const list = [...found].map(([id, title]) => ({ id, title }));
        setChats(list);
        setTgMsg(
          list.length
            ? { ok: true, text: 'নিচের চ্যাট পাওয়া গেছে। আপনারটার আইডি কপি করে "চ্যাট আইডি" ঘরে সংরক্ষণ করুন।' }
            : { ok: false, text: 'কোনো চ্যাট পাওয়া যায়নি। টেলিগ্রামে আপনার বটকে /start লিখে পাঠান, তারপর আবার চেষ্টা করুন।' },
        );
      }
    } catch (e: any) {
      setTgMsg({ ok: false, text: e?.message || 'কাজটি করা যায়নি' });
    } finally {
      setTgBusy('');
    }
  };

  const noMigration = /admin_secret_status|function|schema cache|404/i.test(loadErr);

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="border-b border-stone-200 pb-4">
        <h1 className="font-editorial text-2xl font-bold text-stone-900">AI সহকারী ও টেলিগ্রাম</h1>
        <p className="text-[13px] text-stone-500">
          লাইভ চ্যাটের AI সহকারীর API কী, আর নতুন সুওয়াল এলে টেলিগ্রামে নোটিফিকেশন। কী-গুলো শুধু সার্ভার পড়তে পারে, ব্রাউজারে কখনো দেখানো হয় না।
        </p>
      </div>

      {loadErr && (
        <div className="flex gap-2.5 p-4 rounded-xl border border-amber-200 bg-amber-50 text-[13px] text-amber-900">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {noMigration
              ? 'ডাটাবেসে মাইগ্রেশন 009 এখনো চালানো হয়নি। Supabase → SQL Editor-এ supabase/migrations/009_secrets_telegram_analytics.sql চালান।'
              : `তথ্য আনা যায়নি: ${loadErr}`}
          </span>
        </div>
      )}

      {/* AI assistant */}
      <section className="bg-white p-6 border border-stone-200 rounded-2xl shadow-sm space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-stone-100 pb-3">
          <h3 className="font-editorial text-lg font-bold text-stone-900 flex items-center gap-2">
            <Bot className="w-5 h-5 text-emerald-800" /> AI সহকারী (লাইভ চ্যাট)
          </h3>
          {server && (
            <span className={`text-[12px] font-semibold px-2.5 py-1 rounded-full ${server.ai ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-500'}`}>
              {server.ai ? 'চালু আছে' : 'বন্ধ / কোনো কী নেই'}
            </span>
          )}
        </div>

        {server && !server.store && (
          <div className="flex gap-2.5 p-3.5 rounded-lg border border-amber-200 bg-amber-50 text-[12.5px] text-amber-900 leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              এখানে রাখা কী সার্ভার পড়তে পারবে কেবল যখন হোস্টিং-এ (Vercel → Settings → Environment Variables) <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>{' '}
              দেওয়া থাকবে (Supabase → Project Settings → API Keys → secret key)। এটি একবারই দিতে হয়; তারপর সব কী এখান থেকেই বদলানো যাবে।
            </span>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="flex items-center gap-2.5 text-sm text-stone-700">
            <input type="checkbox" checked={setting.enabled} onChange={(e) => setSetting({ ...setting, enabled: e.target.checked })} className="w-4 h-4 accent-emerald-800" />
            AI সহকারী চালু রাখুন
          </label>
          <div>
            <label className="block text-[13px] font-medium text-stone-700 mb-1">কোন AI ব্যবহার হবে</label>
            <select value={setting.provider} onChange={(e) => setSetting({ ...setting, provider: e.target.value as AiAssistantSetting['provider'] })} className={inputCls}>
              <option value="auto">স্বয়ংক্রিয় (যেটার কী আছে)</option>
              {AI_PROVIDERS.map((p) => (
                <option key={p} value={p}>{PROVIDER_INFO[p].name}</option>
              ))}
            </select>
            <p className="text-[11.5px] text-stone-500 mt-1">বেছে নেওয়াটি কাজ না করলে, কী থাকা অন্যটি দিয়ে উত্তর দেবে।</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {AI_PROVIDERS.map((p) => (
            <div key={p}>
              <label className="block text-[13px] font-medium text-stone-700 mb-1">{PROVIDER_INFO[p].name} মডেল</label>
              <input
                value={setting.models[p]}
                onChange={(e) => setSetting({ ...setting, models: { ...setting.models, [p]: e.target.value } })}
                placeholder={DEFAULT_AI_MODELS[p]}
                className={`${inputCls} font-mono text-[13px]`}
                dir="ltr"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end">
          <button type="button" onClick={saveAi} disabled={savingAi} className={`${btnCls} bg-emerald-900 hover:bg-emerald-800 text-white`}>
            {savingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} {aiSaved ? 'সংরক্ষিত হয়েছে!' : 'AI সেটিং সংরক্ষণ'}
          </button>
        </div>

        <div className="border-t border-stone-100 pt-5 space-y-4">
          <h4 className="text-sm font-bold text-stone-800 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-800" /> API কী
          </h4>
          {AI_PROVIDERS.map((p) => (
            <div key={p}>
              <SecretField label={`${PROVIDER_INFO[p].name} API কী`} secretKey={PROVIDER_INFO[p].secret} status={status} onChanged={refresh} />
              <p className="text-[11.5px] text-stone-500 mt-1">
                কী পাবেন:{' '}
                <a href={PROVIDER_INFO[p].whereUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-800 underline">
                  {PROVIDER_INFO[p].where}
                </a>
              </p>
            </div>
          ))}
          <p className="text-[12px] text-stone-500">কী বদলানোর পর চ্যাটে কার্যকর হতে এক মিনিট পর্যন্ত লাগতে পারে।</p>

          <div className="pt-2 space-y-3">
            <button type="button" onClick={testAi} disabled={testing} className={`${btnCls} border border-emerald-800 text-emerald-900 hover:bg-emerald-50`}>
              {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FlaskConical className="w-3.5 h-3.5" />} AI পরীক্ষা করুন
            </button>
            {testErr && <p className="text-[13px] text-rose-700">{testErr}</p>}
            {testRes && testRes.length > 0 && (
              <ul className="divide-y divide-stone-100 border border-stone-200 rounded-lg text-[13px]">
                {testRes.map((r) => (
                  <li key={r.provider} className="flex items-start gap-2.5 px-3 py-2.5">
                    {r.ok ? <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" /> : <XCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />}
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-800">
                        {PROVIDER_INFO[r.provider].name} <span className="font-mono font-normal text-stone-500" dir="ltr">({r.model})</span>
                      </p>
                      <p className={`break-words ${r.ok ? 'text-stone-600' : 'text-rose-700'}`} dir="ltr">{r.ok ? `কাজ করছে: ${r.message}` : r.message}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Telegram */}
      <section className="bg-white p-6 border border-stone-200 rounded-2xl shadow-sm space-y-5">
        <h3 className="font-editorial text-lg font-bold text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
          <Send className="w-5 h-5 text-sky-700" /> টেলিগ্রাম নোটিফিকেশন (নতুন সুওয়াল)
        </h3>
        <ol className="list-decimal ps-5 text-[13px] text-stone-600 space-y-1 leading-relaxed">
          <li>টেলিগ্রামে <span className="font-mono">@BotFather</span>-কে <span className="font-mono">/newbot</span> লিখে একটি বট বানান, যে টোকেন দেবে তা নিচে সংরক্ষণ করুন।</li>
          <li>আপনার নতুন বটকে টেলিগ্রামে একবার <span className="font-mono">/start</span> লিখে পাঠান (গ্রুপে চাইলে বটকে গ্রুপে যোগ করে একটি মেসেজ দিন)।</li>
          <li>"চ্যাট আইডি খুঁজুন" চাপুন, আপনার আইডি কপি করে "চ্যাট আইডি" ঘরে সংরক্ষণ করুন।</li>
          <li>"টেস্ট মেসেজ" চাপুন। এরপর প্রতিটি নতুন সুওয়াল সাথে সাথে টেলিগ্রামে চলে যাবে।</li>
        </ol>

        <SecretField label="বট টোকেন" secretKey="telegram_bot_token" status={status} placeholder="123456789:AA…" onChanged={refresh} />
        <SecretField label="চ্যাট আইডি" secretKey="telegram_chat_id" status={status} placeholder="যেমন 123456789 বা -100…" onChanged={refresh} />

        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={!!tgBusy} onClick={() => tg('getMe')} className={`${btnCls} border border-stone-200 text-stone-700 hover:bg-stone-50`}>
            {tgBusy === 'getMe' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Bot className="w-3.5 h-3.5" />} বট যাচাই
          </button>
          <button type="button" disabled={!!tgBusy} onClick={() => tg('getUpdates')} className={`${btnCls} border border-stone-200 text-stone-700 hover:bg-stone-50`}>
            {tgBusy === 'getUpdates' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />} চ্যাট আইডি খুঁজুন
          </button>
          <button type="button" disabled={!!tgBusy} onClick={() => tg('test')} className={`${btnCls} bg-sky-700 hover:bg-sky-800 text-white`}>
            {tgBusy === 'test' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} টেস্ট মেসেজ
          </button>
        </div>

        {tgMsg && <p className={`text-[13px] ${tgMsg.ok ? 'text-emerald-800' : 'text-rose-700'}`}>{tgMsg.text}</p>}
        {chats.length > 0 && (
          <ul className="divide-y divide-stone-100 border border-stone-200 rounded-lg text-[13px]">
            {chats.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="text-stone-700">{c.title}</span>
                <code className="font-mono text-stone-900 select-all" dir="ltr">{c.id}</code>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
