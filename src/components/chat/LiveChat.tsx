'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bot, Loader2, MessageCircle, Send, X } from 'lucide-react';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';
import type { Language } from '../../lib/translations';
import { api } from '../../lib/api';
import { LIVE_CHAT_SETTING_KEY, normalizeLiveChat, telegramLink, whatsappLink, type LiveChatSetting } from '../../lib/liveChat';

const TX: Record<
  Language,
  {
    open: string;
    title: string;
    sub: string;
    wa: [string, string];
    tg: [string, string];
    ai: [string, string];
    aiHello: string;
    ph: string;
    send: string;
    back: string;
    thinking: string;
    errUnavailable: string;
    errRate: string;
    errRefusal: string;
    errFailed: string;
    note: string;
    askScholar: string;
    none: string;
  }
> = {
  bn: {
    open: 'লাইভ চ্যাট',
    title: 'আসসালামু আলাইকুম 👋',
    sub: 'কীভাবে সাহায্য করতে পারি? নিচের যেকোনো মাধ্যমে যোগাযোগ করুন।',
    wa: ['হোয়াটসঅ্যাপ', 'সরাসরি আমাদের সাথে কথা বলুন'],
    tg: ['টেলিগ্রাম', 'টেলিগ্রামে বার্তা পাঠান'],
    ai: ['AI সহকারী', 'জরুরি প্রশ্নের তাৎক্ষণিক উত্তর'],
    aiHello: 'আসসালামু আলাইকুম! আমি হুজ্জাতুল ইসলাম-এর AI সহকারী। নামায, রোযা, পবিত্রতা বা যেকোনো জরুরি দ্বীনি প্রশ্ন লিখুন, সংক্ষেপে উত্তর দেওয়ার চেষ্টা করব।',
    ph: 'আপনার প্রশ্ন লিখুন…',
    send: 'পাঠান',
    back: 'ফিরে যান',
    thinking: 'উত্তর লেখা হচ্ছে…',
    errUnavailable: 'AI সহকারী এই মুহূর্তে চালু নেই। হোয়াটসঅ্যাপ/টেলিগ্রামে যোগাযোগ করুন অথবা সুওয়াল-জওয়াব পাতায় প্রশ্ন পাঠান।',
    errRate: 'অল্প সময়ে অনেক প্রশ্ন এসেছে। কয়েক মিনিট পর আবার চেষ্টা করুন।',
    errRefusal: 'এই প্রশ্নের উত্তর এখানে দেওয়া যাচ্ছে না। অনুগ্রহ করে সুওয়াল-জওয়াব পাতায় প্রশ্নটি পাঠান।',
    errFailed: 'উত্তর আনা যায়নি। একটু পর আবার চেষ্টা করুন।',
    note: 'AI-এর উত্তর সাধারণ নির্দেশনা মাত্র; ব্যক্তিগত ফতোয়ার জন্য আলেমের পরামর্শ নিন।',
    askScholar: 'আলেমকে প্রশ্ন করুন',
    none: 'যোগাযোগের নম্বর এখনো যোগ করা হয়নি।',
  },
  ar: {
    open: 'الدردشة المباشرة',
    title: 'السلام عليكم 👋',
    sub: 'كيف يمكننا مساعدتك؟ تواصل معنا عبر إحدى الوسائل التالية.',
    wa: ['واتساب', 'تحدّث معنا مباشرة'],
    tg: ['تيليجرام', 'أرسل رسالة على تيليجرام'],
    ai: ['المساعد الذكي', 'إجابة فورية للأسئلة العاجلة'],
    aiHello: 'السلام عليكم! أنا المساعد الذكي لموقع حجة الإسلام. اكتب سؤالك العاجل عن الصلاة أو الصيام أو الطهارة وسأجيب باختصار.',
    ph: 'اكتب سؤالك…',
    send: 'إرسال',
    back: 'رجوع',
    thinking: 'جارٍ كتابة الإجابة…',
    errUnavailable: 'المساعد الذكي غير متاح الآن. تواصل عبر واتساب/تيليجرام أو أرسل سؤالك في صفحة الأسئلة.',
    errRate: 'أسئلة كثيرة في وقت قصير. حاول بعد دقائق.',
    errRefusal: 'لا يمكن الإجابة عن هذا السؤال هنا. أرسله من صفحة الأسئلة والأجوبة.',
    errFailed: 'تعذّر جلب الإجابة. حاول لاحقًا.',
    note: 'إجابات المساعد إرشاد عام؛ استشر عالمًا في الفتاوى الشخصية.',
    askScholar: 'اسأل عالمًا',
    none: 'لم تُضف أرقام التواصل بعد.',
  },
  en: {
    open: 'Live chat',
    title: 'Assalamu alaikum 👋',
    sub: 'How can we help? Reach us through any of these.',
    wa: ['WhatsApp', 'Talk to us directly'],
    tg: ['Telegram', 'Send us a message on Telegram'],
    ai: ['AI assistant', 'Instant answers to urgent questions'],
    aiHello: 'Assalamu alaikum! I am the Hujjatul Islam AI assistant. Ask any urgent question about prayer, fasting or purity and I will answer briefly.',
    ph: 'Type your question…',
    send: 'Send',
    back: 'Back',
    thinking: 'Writing an answer…',
    errUnavailable: 'The AI assistant is not available right now. Use WhatsApp/Telegram or send your question on the Q&A page.',
    errRate: 'Too many questions in a short time. Please try again in a few minutes.',
    errRefusal: 'This question can’t be answered here. Please send it through the Q&A page.',
    errFailed: 'Could not get an answer. Please try again shortly.',
    note: 'AI answers are general guidance; ask a scholar for a personal fatwa.',
    askScholar: 'Ask a scholar',
    none: 'Contact numbers have not been added yet.',
  },
};

type Msg = { role: 'user' | 'assistant'; content: string; error?: boolean };

const WhatsAppIcon = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" />
  </svg>
);

const TelegramIcon = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M9.78 15.27 9.6 18.9c.37 0 .53-.16.73-.35l1.75-1.67 3.63 2.66c.67.37 1.14.18 1.32-.62l2.39-11.2c.22-.98-.35-1.37-1-1.13L4.4 11.95c-.96.37-.95.91-.16 1.15l3.6 1.12 8.36-5.27c.39-.26.75-.12.46.14" />
  </svg>
);

export const LiveChat: React.FC = () => {
  const { language } = useLanguage();
  const lp = useLocalePath();
  const tx = TX[language];
  const [cfg, setCfg] = useState<LiveChatSetting | null>(null);
  const [aiReady, setAiReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'menu' | 'ai'>('menu');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    api.getSiteSetting(LIVE_CHAT_SETTING_KEY).then((v) => alive && setCfg(normalizeLiveChat(v)));
    fetch('/api/chat')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => alive && setAiReady(Boolean(j?.ai)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panelRef.current && !panelRef.current.contains(t) && !(t as Element).closest?.('[data-chat-launcher]')) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && view === 'ai') setTimeout(() => inputRef.current?.focus(), 60);
  }, [open, view]);

  if (!cfg || !cfg.enabled) return null;
  const wa = whatsappLink(cfg.whatsapp, cfg.greeting);
  const tg = telegramLink(cfg.telegram);
  const showAi = cfg.ai_enabled && aiReady;
  if (!wa && !tg && !showAi) return null;

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = input.trim();
    if (!q || busy) return;
    const history: Msg[] = [...msgs.filter((m) => !m.error), { role: 'user', content: q }];
    setMsgs((m) => [...m, { role: 'user', content: q }]);
    setInput('');
    setBusy(true);
    let reply: Msg;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.reply) reply = { role: 'assistant', content: j.reply };
      else {
        const err =
          res.status === 503 ? tx.errUnavailable : res.status === 429 ? tx.errRate : j.error === 'refusal' ? tx.errRefusal : tx.errFailed;
        reply = { role: 'assistant', content: err, error: true };
      }
    } catch {
      reply = { role: 'assistant', content: tx.errFailed, error: true };
    }
    setMsgs((m) => [...m, reply]);
    setBusy(false);
  };

  const option = 'group flex items-center gap-3 p-3 rounded-2xl border border-stone-200 hover:border-transparent hover:shadow-md transition-all bg-white';

  return (
    <>
      {open && (
        <div data-no-autotranslate
          ref={panelRef}
          role="dialog"
          aria-label={tx.open}
          className="fixed z-50 end-3 sm:end-6 bottom-[10.5rem] lg:bottom-24 w-[calc(100vw-1.5rem)] max-w-sm rounded-3xl bg-white shadow-2xl shadow-emerald-950/25 ring-1 ring-stone-200 overflow-hidden anim-pop flex flex-col max-h-[min(36rem,calc(100dvh-13rem))] lg:max-h-[min(38rem,calc(100dvh-8rem))]"
        >
          {/* header */}
          <div className="relative bg-gradient-to-br from-emerald-800 to-emerald-950 text-white px-5 py-4 shrink-0">
            <div className="flex items-center gap-3">
              {view === 'ai' && (
                <button type="button" onClick={() => setView('menu')} aria-label={tx.back} className="p-1.5 -ms-1.5 rounded-lg hover:bg-white/10">
                  <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
                </button>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-bold text-lg leading-tight">{view === 'ai' ? tx.ai[0] : tx.title}</p>
                <p className="text-[12.5px] text-emerald-100/80 leading-snug">{view === 'ai' ? tx.note : tx.sub}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="p-1.5 -me-1.5 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {view === 'menu' ? (
            <div className="p-4 space-y-2.5 overflow-y-auto">
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className={`${option} hover:bg-[#25D366]/5`}>
                  <span className="w-11 h-11 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
                    <WhatsAppIcon className="w-6 h-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-stone-900">{tx.wa[0]}</span>
                    <span className="block text-[12.5px] text-stone-500">{tx.wa[1]}</span>
                  </span>
                </a>
              )}
              {tg && (
                <a href={tg} target="_blank" rel="noopener noreferrer" className={`${option} hover:bg-[#229ED9]/5`}>
                  <span className="w-11 h-11 rounded-xl bg-[#229ED9] text-white flex items-center justify-center shrink-0">
                    <TelegramIcon className="w-6 h-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-stone-900">{tx.tg[0]}</span>
                    <span className="block text-[12.5px] text-stone-500">{tx.tg[1]}</span>
                  </span>
                </a>
              )}
              {!wa && !tg && <p className="text-sm text-stone-500 px-1">{tx.none}</p>}
              {showAi && (
                <button
                  type="button"
                  onClick={() => {
                    setView('ai');
                    if (!msgs.length) setMsgs([{ role: 'assistant', content: tx.aiHello }]);
                  }}
                  className={`${option} w-full text-start hover:bg-amber-50`}
                >
                  <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-emerald-950 flex items-center justify-center shrink-0">
                    <Bot className="w-6 h-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-stone-900">{tx.ai[0]}</span>
                    <span className="block text-[12.5px] text-stone-500">{tx.ai[1]}</span>
                  </span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50" aria-live="polite">
                {msgs.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <p
                      dir="auto"
                      className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-emerald-800 text-white rounded-ee-md'
                          : m.error
                            ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200 rounded-es-md'
                            : 'bg-white text-stone-800 ring-1 ring-stone-200 rounded-es-md'
                      }`}
                    >
                      {m.content}
                    </p>
                  </div>
                ))}
                {busy && (
                  <div className="flex items-center gap-2 text-sm text-stone-500">
                    <Loader2 className="w-4 h-4 animate-spin" /> {tx.thinking}
                  </div>
                )}
              </div>
              <div className="border-t border-stone-200 p-3 space-y-2 shrink-0 bg-white">
                <form onSubmit={send} className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value.slice(0, 1500))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                    rows={1}
                    dir="auto"
                    placeholder={tx.ph}
                    aria-label={tx.ph}
                    className="flex-1 resize-none max-h-28 px-3 py-2.5 rounded-xl border border-stone-200 text-[15px] focus:outline-none focus:border-emerald-700"
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    aria-label={tx.send}
                    className="w-11 h-11 shrink-0 rounded-xl bg-emerald-800 text-white flex items-center justify-center hover:bg-emerald-700 disabled:opacity-40"
                  >
                    <Send className="w-5 h-5 rtl:-scale-x-100" />
                  </button>
                </form>
                <Link href={lp('/qa')} onClick={() => setOpen(false)} className="block text-center text-[12.5px] font-semibold text-emerald-800 hover:underline">
                  {tx.askScholar} →
                </Link>
              </div>
            </>
          )}
        </div>
      )}

      {/* launcher — sits above the mobile tab bar */}
      <button
        type="button"
        data-chat-launcher
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={tx.open}
        className="fixed z-50 end-3 sm:end-6 bottom-24 lg:bottom-6 w-14 h-14 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-900 text-white shadow-xl shadow-emerald-950/30 ring-4 ring-white flex items-center justify-center hover:scale-105 transition-transform"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-7 h-7" />}
        {!open && <span className="absolute top-1 end-1 w-3 h-3 rounded-full bg-amber-400 ring-2 ring-white animate-pulse" aria-hidden="true" />}
      </button>
    </>
  );
};
