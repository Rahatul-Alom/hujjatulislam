'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LogIn, Shield, ArrowRight, AlertCircle, Copy, Check, Terminal } from 'lucide-react';
import { BrandMark } from '../components/layout/BrandMark';
import { GoogleSignIn, readNextPath } from '../components/auth/GoogleSignIn';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { signIn, isDemoMode } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = await signIn(email, password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else {
      // "/login?next=/qa" -> back to where the visitor came from (same-site relative paths only)
      onNavigate(readNextPath());
    }
  };

  const [copiedSql, setCopiedSql] = useState(false);

  const fillQuickDemo = (role: 'admin' | 'reader') => {
    if (role === 'admin') {
      setEmail('admin@albayan.org');
      setPassword('demo-only');
    } else {
      setEmail('reader@albayan.org');
      setPassword('demo-only');
    }
  };

  const fixSql = `UPDATE auth.users
SET 
  confirmation_token = COALESCE(confirmation_token, ''),
  recovery_token = COALESCE(recovery_token, ''),
  email_change_token_new = COALESCE(email_change_token_new, ''),
  email_change = COALESCE(email_change, ''),
  email_change_token_current = COALESCE(email_change_token_current, ''),
  reauthentication_token = COALESCE(reauthentication_token, ''),
  phone_change = COALESCE(phone_change, ''),
  phone_change_token = COALESCE(phone_change_token, '')
WHERE email = 'admin@albayan.org';`;

  const copyFixSql = () => {
    navigator.clipboard.writeText(fixSql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const isSchemaError = error.toLowerCase().includes('database error querying schema') || error.toLowerCase().includes('querying schema');

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 border border-stone-200/90 rounded-sm shadow-xs">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandMark size="lg" />
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900">
            {t.auth.loginTitle}
          </h2>
          <p className="text-xs text-stone-500">
            {t.auth.loginSubtitle}
          </p>
        </div>

        {/* Quick Demo Pre-fill Pills (dev server without a backend only) */}
        {isDemoMode && (
        <div className="p-3 bg-stone-50 border border-stone-200 rounded-md text-xs space-y-2">
          <span className="font-semibold text-stone-700 block">
            Quick Demo Accounts:
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fillQuickDemo('admin')}
              className="px-2.5 py-1 bg-emerald-900 text-white rounded-xs hover:bg-emerald-800 transition-colors"
            >
              Fill Admin
            </button>
            <button
              type="button"
              onClick={() => fillQuickDemo('reader')}
              className="px-2.5 py-1 bg-stone-200 text-stone-800 rounded-xs hover:bg-stone-300 transition-colors"
            >
              Fill Reader
            </button>
          </div>
        </div>
        )}

        {error && (
          <div className="space-y-3">
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-md flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold block">লগইন ত্রুটি: {error}</span>
                {process.env.NODE_ENV === 'development' && isSchemaError && (
                  <p className="text-[12.5px] text-rose-700 leading-relaxed">
                    Supabase Auth এর GoTrue সার্ভার <code>auth.users</code> টেবিলে টোকেন কলামগুলোতে <code>NULL</code> ভ্যালু পেলে এই 500 এরর দেয় (ম্যানুয়াল SQL ইনসার্টের কারণে)।
                  </p>
                )}
              </div>
            </div>

            {process.env.NODE_ENV === 'development' && isSchemaError && (
              <div className="p-3.5 bg-stone-900 border border-stone-800 rounded-md text-stone-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-semibold text-emerald-400 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Supabase SQL সমাধান (১ ক্লিকে রান করুন):</span>
                  </span>
                  <button
                    type="button"
                    onClick={copyFixSql}
                    className="flex items-center gap-1 px-2 py-0.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded text-[11.5px] font-semibold transition-colors"
                  >
                    {copiedSql ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedSql ? 'কপি হয়েছে!' : 'SQL কপি করুন'}</span>
                  </button>
                </div>
                <pre className="p-2.5 bg-black/60 rounded text-[11.5px] font-mono text-emerald-300 overflow-x-auto leading-relaxed border border-stone-800">
                  {fixSql}
                </pre>
                <p className="text-[11.5px] text-stone-400 leading-relaxed">
                  💡 অথবা <strong>Supabase Dashboard</strong> &gt; <strong>Authentication</strong> &gt; <strong>Users</strong> এ গিয়ে এই ইমেইলটি ডিলিট করে &apos;Add user&apos; দিয়ে পাসওয়ার্ড <code>••••••••</code> দিয়ে তৈরি করতে পারেন।
                </p>
              </div>
            )}
          </div>
        )}

        <GoogleSignIn />

        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-stone-700 font-medium mb-1">
              {t.auth.emailLabel}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 transition-colors"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-stone-700 font-medium mb-1">
              {t.auth.passwordLabel}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 transition-colors"
              placeholder="••••••••"
            />
          </div>

          <div className="flex justify-end -mt-1">
            <button
              type="button"
              onClick={() => onNavigate('/forgot-password')}
              className="text-[12.5px] text-stone-500 hover:text-emerald-900 underline-offset-2 hover:underline"
            >
              {t.auth.forgotPassword}
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-white bg-emerald-900 hover:bg-emerald-800 rounded-md transition-all active:scale-[0.98] shadow-xs disabled:opacity-70"
          >
            {submitting ? t.common.loading : t.auth.loginBtn}
          </button>
        </form>

        <div className="pt-4 border-t border-stone-100 text-center">
          <button
            onClick={() => onNavigate(`/register${readNextPath() === '/' ? '' : `?next=${readNextPath()}`}`)}
            className="text-xs text-stone-600 hover:text-emerald-900 transition-colors"
          >
            {t.auth.noAccount}
          </button>
        </div>
      </div>
    </div>
  );
};
