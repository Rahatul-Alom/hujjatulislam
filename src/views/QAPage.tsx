'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronDown, Loader2, Lock, LogIn, MessageCircleQuestion, Send, UserPlus } from 'lucide-react';
import { useLanguage, useLocalePath } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { renderPostContent } from '../lib/postContent';
import type { Language } from '../lib/translations';
import type { PublicQuestion } from '../types/database';

const TX: Record<
  Language,
  {
    kicker: string;
    title: string;
    subtitle: string;
    formTitle: string;
    name: string;
    phone: string;
    address: string;
    question: string;
    questionHint: string;
    hideName: string;
    privacy: string;
    submit: string;
    sending: string;
    sent: string;
    sentDesc: string;
    another: string;
    errName: string;
    errPhone: string;
    errAddress: string;
    errQuestion: string;
    errInvalid: string;
    errRate: string;
    errUnavailable: string;
    loginTitle: string;
    loginDesc: string;
    login: string;
    register: string;
    errAuth: string;
    recent: string;
    q: string;
    a: string;
    askedBy: string;
    anonymous: string;
    readMore: string;
    showLess: string;
    loadMore: string;
    empty: string;
  }
> = {
  bn: {
    kicker: 'পবিত্র কুরআন শরীফ ও পবিত্র সুন্নাহ শরীফ উনাদের আলোকে',
    title: 'সুওয়াল-জওয়াব',
    subtitle: 'দ্বীনি বিষয়ে আপনার প্রশ্ন পাঠান। যাচাই-বাছাই করে উত্তর এই পাতায় প্রকাশ করা হবে, ইনশাআল্লাহ।',
    formTitle: 'আপনার সুওয়াল পাঠান',
    name: 'নাম',
    phone: 'মোবাইল নম্বর',
    address: 'ঠিকানা',
    question: 'আপনার সুওয়াল (প্রশ্ন)',
    questionHint: 'প্রশ্নটি স্পষ্ট ও বিস্তারিত লিখুন।',
    hideName: 'উত্তর প্রকাশের সময় আমার নাম দেখাবেন না',
    privacy: 'আপনার মোবাইল নম্বর ও ঠিকানা কখনো প্রকাশ করা হবে না।',
    submit: 'সুওয়াল জমা দিন',
    sending: 'জমা হচ্ছে…',
    sent: 'জাযাকাল্লাহু খাইরান! আপনার সুওয়াল জমা হয়েছে।',
    sentDesc: 'জওয়াব প্রকাশিত হলে এই পাতার নিচের তালিকায় দেখতে পাবেন, ইনশাআল্লাহ।',
    another: 'আরেকটি সুওয়াল করুন',
    errName: 'অনুগ্রহ করে আপনার নাম লিখুন।',
    errPhone: 'একটি সঠিক মোবাইল নম্বর লিখুন।',
    errAddress: 'অনুগ্রহ করে আপনার ঠিকানা লিখুন।',
    errQuestion: 'প্রশ্নটি অন্তত ১০ অক্ষরের হতে হবে।',
    errInvalid: 'কিছু তথ্য সঠিক নয়। অনুগ্রহ করে আবার দেখে নিন।',
    errRate: 'আজ এই নম্বর থেকে অনেকগুলো প্রশ্ন জমা হয়েছে। আগামীকাল আবার চেষ্টা করুন।',
    loginTitle: 'প্রশ্ন পাঠাতে লগইন করুন',
    loginDesc: 'সুওয়াল পাঠাতে একটি অ্যাকাউন্ট লাগবে। Google দিয়ে এক ক্লিকে, অথবা নাম-ইমেইল-পাসওয়ার্ড দিয়ে অ্যাকাউন্ট খুলতে পারবেন।',
    login: 'লগইন',
    register: 'নতুন অ্যাকাউন্ট',
    errAuth: 'আপনার লগইনের মেয়াদ শেষ হয়েছে। আবার লগইন করে চেষ্টা করুন।',
    errUnavailable: 'এই মুহূর্তে প্রশ্ন জমা নেওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।',
    recent: 'সাম্প্রতিক সুওয়াল-জওয়াব',
    q: 'সুওয়াল',
    a: 'জওয়াব',
    askedBy: 'প্রশ্নকারী',
    anonymous: 'নাম প্রকাশে অনিচ্ছুক',
    readMore: 'সম্পূর্ণ জওয়াব পড়ুন',
    showLess: 'সংক্ষেপ করুন',
    loadMore: 'আরও দেখুন',
    empty: 'এখনো কোনো সুওয়াল-জওয়াব প্রকাশিত হয়নি।',
  },
  ar: {
    kicker: 'في ضوء القرآن والسنة',
    title: 'سؤال وجواب',
    subtitle: 'أرسل سؤالك الشرعي، وسيُنشر الجواب في هذه الصفحة بعد المراجعة إن شاء الله.',
    formTitle: 'أرسل سؤالك',
    name: 'الاسم',
    phone: 'رقم الجوال',
    address: 'العنوان',
    question: 'سؤالك',
    questionHint: 'اكتب سؤالك بوضوح وتفصيل.',
    hideName: 'لا تُظهر اسمي عند نشر الجواب',
    privacy: 'لن يُنشر رقم جوالك ولا عنوانك أبدًا.',
    submit: 'إرسال السؤال',
    sending: 'جارٍ الإرسال…',
    sent: 'جزاك الله خيرًا! تم استلام سؤالك.',
    sentDesc: 'عند نشر الجواب ستجده في القائمة أسفل هذه الصفحة إن شاء الله.',
    another: 'اطرح سؤالًا آخر',
    errName: 'يرجى كتابة اسمك.',
    errPhone: 'يرجى إدخال رقم جوال صحيح.',
    errAddress: 'يرجى كتابة عنوانك.',
    errQuestion: 'يجب ألا يقل السؤال عن ١٠ أحرف.',
    errInvalid: 'بعض البيانات غير صحيحة، يرجى المراجعة.',
    errRate: 'وصلنا عدد كبير من الأسئلة من هذا الرقم اليوم، حاول غدًا.',
    loginTitle: 'سجّل الدخول لإرسال سؤالك',
    loginDesc: 'تحتاج إلى حساب لإرسال سؤال. يمكنك الدخول بحساب Google بنقرة واحدة، أو إنشاء حساب بالاسم والبريد وكلمة المرور.',
    login: 'تسجيل الدخول',
    register: 'حساب جديد',
    errAuth: 'انتهت جلستك. سجّل الدخول مرة أخرى ثم حاول.',
    errUnavailable: 'تعذّر استلام الأسئلة حاليًا، حاول لاحقًا.',
    recent: 'أحدث الأسئلة والأجوبة',
    q: 'السؤال',
    a: 'الجواب',
    askedBy: 'السائل',
    anonymous: 'فضّل عدم ذكر اسمه',
    readMore: 'اقرأ الجواب كاملًا',
    showLess: 'عرض أقل',
    loadMore: 'عرض المزيد',
    empty: 'لم تُنشر أي أسئلة بعد.',
  },
  en: {
    kicker: 'In the light of the Quran and Sunnah',
    title: 'Questions & Answers',
    subtitle: 'Send us your question about the deen. Answers are reviewed and published on this page, in sha Allah.',
    formTitle: 'Ask a question',
    name: 'Name',
    phone: 'Mobile number',
    address: 'Address',
    question: 'Your question',
    questionHint: 'Please write your question clearly and in detail.',
    hideName: "Don't show my name when the answer is published",
    privacy: 'Your mobile number and address are never published.',
    submit: 'Submit question',
    sending: 'Submitting…',
    sent: 'JazakAllahu khayran! Your question has been received.',
    sentDesc: 'Once it is answered you will find it in the list below, in sha Allah.',
    another: 'Ask another question',
    errName: 'Please enter your name.',
    errPhone: 'Please enter a valid mobile number.',
    errAddress: 'Please enter your address.',
    errQuestion: 'The question must be at least 10 characters.',
    errInvalid: 'Some details look wrong. Please check and try again.',
    errRate: 'Many questions came from this number today. Please try again tomorrow.',
    loginTitle: 'Sign in to send a question',
    loginDesc: 'You need an account to send a question. Sign in with Google in one click, or create an account with your name, email and password.',
    login: 'Sign in',
    register: 'Create account',
    errAuth: 'Your session has ended. Please sign in again and retry.',
    errUnavailable: "We can't take questions right now. Please try again later.",
    recent: 'Recent questions & answers',
    q: 'Question',
    a: 'Answer',
    askedBy: 'Asked by',
    anonymous: 'Name withheld',
    readMore: 'Read the full answer',
    showLess: 'Show less',
    loadMore: 'Load more',
    empty: 'No answers have been published yet.',
  },
};

const LOCALE: Record<Language, string> = { bn: 'bn-BD', ar: 'ar-SA', en: 'en-GB' };
const PAGE = 10;

/** Bengali/Arabic digits → ASCII, keep only + and digits */
const cleanPhone = (v: string) =>
  v
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^0-9+]/g, '');

type Field = 'name' | 'phone' | 'address' | 'question';

const QAItem: React.FC<{ item: PublicQuestion; lang: Language }> = ({ item, lang }) => {
  const tx = TX[lang];
  const [open, setOpen] = useState(false);
  const long = item.answer.length > 700;
  const body = useMemo(() => renderPostContent(item.answer), [item.answer]);
  const date = item.published_at
    ? new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(item.published_at))
    : '';
  const dir = item.language === 'ar' ? 'rtl' : 'ltr';

  return (
    <article id={`q-${item.id}`} data-reveal="" className="scroll-mt-24 bg-white border border-stone-200 rounded-lg overflow-hidden shadow-xs">
      <div className="p-5 sm:p-6 bg-emerald-50/50 border-b border-emerald-100">
        <p className="text-[12.5px] uppercase tracking-widest font-semibold text-emerald-800 mb-2">{tx.q}</p>
        <p lang={item.language} dir={dir} className="font-editorial text-lg sm:text-xl text-stone-900 leading-relaxed whitespace-pre-line">
          {item.question}
        </p>
        <p className="mt-3 text-xs text-stone-500">
          {tx.askedBy}: {item.asker || tx.anonymous}
          {date && <> · {date}</>}
        </p>
      </div>
      <div className="p-5 sm:p-6">
        <p className="text-[12.5px] uppercase tracking-widest font-semibold text-amber-700 mb-3">{tx.a}</p>
        <div className="relative">
          <div
            lang={item.language}
            dir={dir}
            className={`prose-reading text-stone-800 leading-loose space-y-4 ${item.language === 'ar' ? 'font-arabic text-lg leading-[2.2]' : ''} ${
              long && !open ? 'max-h-72 overflow-hidden' : ''
            }`}
          >
            {body}
          </div>
          {long && !open && <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent pointer-events-none" />}
        </div>
        {long && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
          >
            {open ? tx.showLess : tx.readMore}
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
    </article>
  );
};

export const QAPage: React.FC<{ initial: PublicQuestion[]; total: number }> = ({ initial, total: initialTotal }) => {
  const { language: lang } = useLanguage();
  const lp = useLocalePath();
  const { user, profile, isLoading: authLoading } = useAuth();
  const tx = TX[lang];

  const [form, setForm] = useState({ name: '', phone: '', address: '', question: '', hideName: false, website: '' });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [items, setItems] = useState<PublicQuestion[]>(initial);
  const [total, setTotal] = useState(initialTotal);
  const [loadingMore, setLoadingMore] = useState(false);

  // signed-in readers: start with the name on their account
  useEffect(() => {
    if (profile?.full_name) setForm((f) => (f.name ? f : { ...f, name: profile.full_name!.slice(0, 100) }));
  }, [profile?.full_name]);

  const set = (k: keyof typeof form, v: string | boolean) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<Field, string>> = {};
    const name = form.name.trim();
    const phone = cleanPhone(form.phone);
    if (name.length < 2 || name.length > 100) e.name = tx.errName;
    if (!/^\+?[0-9]{6,20}$/.test(phone)) e.phone = tx.errPhone;
    if (form.address.trim().length < 2) e.address = tx.errAddress;
    if (form.question.trim().length < 10) e.question = tx.errQuestion;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setSubmitError('');
    if (form.website) {
      // honeypot filled in: a bot. Pretend it worked.
      setSent(true);
      return;
    }
    if (!validate()) return;
    setBusy(true);
    const res = await api.submitQuestion({
      name: form.name,
      phone: cleanPhone(form.phone),
      address: form.address,
      question: form.question,
      language: lang,
      hideName: form.hideName,
    });
    setBusy(false);
    if (res === 'ok') {
      setSent(true);
      setForm({ name: '', phone: '', address: '', question: '', hideName: false, website: '' });
    } else {
      setSubmitError(res === 'invalid' ? tx.errInvalid : res === 'rate' ? tx.errRate : res === 'auth' ? tx.errAuth : tx.errUnavailable);
    }
  };

  const loadMore = async () => {
    setLoadingMore(true);
    const res = await api.getPublishedQuestions(PAGE, items.length);
    setLoadingMore(false);
    if (res.items.length) {
      setItems((cur) => [...cur, ...res.items.filter((x) => !cur.some((c) => c.id === x.id))]);
      setTotal(res.total);
    } else {
      setTotal(items.length);
    }
  };

  const input =
    'w-full px-3.5 py-2.5 rounded-md border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700 transition-colors';
  const fieldCls = (k: Field) => `${input} ${errors[k] ? 'border-rose-400' : 'border-stone-200'}`;
  const err = (k: Field) =>
    errors[k] ? (
      <p id={`${k}-err`} className="mt-1 text-xs text-rose-700" role="alert">
        {errors[k]}
      </p>
    ) : null;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-emerald-950 text-stone-100">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #fcd34d 0 1px, transparent 1px 22px), repeating-linear-gradient(-45deg, #fcd34d 0 1px, transparent 1px 22px)',
          }}
        />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center anim-fade-up">
          <p className="text-[12.5px] uppercase tracking-[0.25em] text-amber-300 font-semibold mb-3">{tx.kicker}</p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold">{tx.title}</h1>
          <p className="mt-4 text-emerald-100/80 max-w-2xl mx-auto leading-relaxed">{tx.subtitle}</p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-10 relative pb-20 space-y-14">
        {/* Form */}
        <section className="bg-white border border-stone-200 rounded-lg shadow-lg p-5 sm:p-8 anim-fade-up" style={{ animationDelay: '80ms' }}>
          {authLoading ? (
            <div className="py-12 flex justify-center text-stone-400">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : !user ? (
            <div className="text-center py-6 sm:py-8 space-y-4">
              <span className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-800 inline-flex items-center justify-center">
                <Lock className="w-7 h-7" />
              </span>
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-stone-900">{tx.loginTitle}</h2>
              <p className="text-stone-600 max-w-lg mx-auto leading-relaxed">{tx.loginDesc}</p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Link
                  href={`${lp('/login')}?next=/qa`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 text-white font-semibold hover:bg-emerald-900"
                >
                  <LogIn className="w-4 h-4" /> {tx.login}
                </Link>
                <Link
                  href={`${lp('/register')}?next=/qa`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-emerald-800/30 text-emerald-900 font-semibold hover:bg-emerald-50"
                >
                  <UserPlus className="w-4 h-4" /> {tx.register}
                </Link>
              </div>
            </div>
          ) : sent ? (
            <div className="text-center py-8 space-y-3 anim-pop" role="status">
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-stone-900">{tx.sent}</h2>
              <p className="text-sm text-stone-600">{tx.sentDesc}</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 px-4 py-2 text-sm font-semibold text-emerald-900 border border-emerald-800/30 rounded-md hover:bg-emerald-50"
              >
                {tx.another}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-stone-900 flex items-center gap-2">
                <MessageCircleQuestion className="w-6 h-6 text-emerald-800" />
                {tx.formTitle}
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-sm font-medium text-stone-700">
                    {tx.name} <span className="text-rose-600">*</span>
                  </span>
                  <input
                    value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                    autoComplete="name"
                    maxLength={100}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'name-err' : undefined}
                    className={`mt-1 ${fieldCls('name')}`}
                  />
                  {err('name')}
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-stone-700">
                    {tx.phone} <span className="text-rose-600">*</span>
                  </span>
                  <input
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={form.phone}
                    onChange={(e) => set('phone', e.target.value)}
                    autoComplete="tel"
                    maxLength={25}
                    placeholder="01XXXXXXXXX"
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? 'phone-err' : undefined}
                    className={`mt-1 ${fieldCls('phone')}`}
                  />
                  {err('phone')}
                </label>
              </div>

              <label className="block">
                <span className="text-sm font-medium text-stone-700">
                  {tx.address} <span className="text-rose-600">*</span>
                </span>
                <input
                  value={form.address}
                  onChange={(e) => set('address', e.target.value)}
                  autoComplete="street-address"
                  maxLength={300}
                  aria-invalid={!!errors.address}
                  aria-describedby={errors.address ? 'address-err' : undefined}
                  className={`mt-1 ${fieldCls('address')}`}
                />
                {err('address')}
              </label>

              <label className="block">
                <span className="text-sm font-medium text-stone-700">
                  {tx.question} <span className="text-rose-600">*</span>
                </span>
                <textarea
                  value={form.question}
                  onChange={(e) => set('question', e.target.value)}
                  rows={6}
                  maxLength={5000}
                  dir="auto"
                  aria-invalid={!!errors.question}
                  aria-describedby={errors.question ? 'question-err' : 'question-hint'}
                  className={`mt-1 ${fieldCls('question')} leading-relaxed resize-y`}
                />
                <span className="mt-1 flex justify-between text-xs text-stone-500">
                  <span id="question-hint">{tx.questionHint}</span>
                  <span className="tabular-nums">{form.question.length}/5000</span>
                </span>
                {err('question')}
              </label>

              {/* honeypot: hidden from people, bots fill it in */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => set('website', e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.hideName}
                  onChange={(e) => set('hideName', e.target.checked)}
                  className="w-4 h-4 accent-emerald-800"
                />
                {tx.hideName}
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-stone-100">
                <p className="text-xs text-stone-500 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  {tx.privacy}
                </p>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-70 transition-colors active:scale-[0.98]"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 rtl:-scale-x-100" />}
                  {busy ? tx.sending : tx.submit}
                </button>
              </div>
              {submitError && (
                <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2" role="alert">
                  {submitError}
                </p>
              )}
            </form>
          )}
        </section>

        {/* Recently published */}
        <section className="space-y-5">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 border-b border-stone-200 pb-3">{tx.recent}</h2>
          {items.length === 0 ? (
            <p className="text-center text-stone-500 py-12 bg-white/60 border border-dashed border-stone-300 rounded-lg">{tx.empty}</p>
          ) : (
            <div className="space-y-5">
              {items.map((it) => (
                <QAItem key={it.id} item={it} lang={lang} />
              ))}
            </div>
          )}
          {items.length > 0 && items.length < total && (
            <div className="text-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-md border border-stone-300 bg-white text-sm font-semibold text-stone-700 hover:border-emerald-800 hover:text-emerald-900 disabled:opacity-60"
              >
                {loadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
                {tx.loadMore}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
