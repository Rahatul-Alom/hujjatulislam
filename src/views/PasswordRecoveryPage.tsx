'use client';

import React, { useState } from 'react';
import { KeyRound, MailCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface Props {
  /** "request" = ask for the e-mail link, "update" = choose the new password (after following the link) */
  mode: 'request' | 'update';
  onNavigate: (path: string) => void;
}

export const PasswordRecoveryPage: React.FC<Props> = ({ mode, onNavigate }) => {
  const { sendPasswordReset, updatePassword, user, isLoading } = useAuth();
  const { t, language } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'update') {
      if (password.length < 8) return setError(t.auth.passwordTooShort);
      if (password !== confirm) return setError(t.auth.passwordMismatch);
    }
    setSubmitting(true);
    const res = mode === 'request' ? await sendPasswordReset(email, language) : await updatePassword(password);
    setSubmitting(false);
    if (res.error) setError(res.error);
    else setDone(true);
  };

  const inputCls =
    'w-full px-3.5 py-2.5 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10 transition';

  // The reset link signs the visitor in with a short-lived recovery session; without one the form cannot work.
  const missingSession = mode === 'update' && !isLoading && !user;

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="anim-fade-up w-full max-w-md bg-white border border-stone-200 rounded-sm shadow-xs p-8 space-y-5 text-xs sm:text-sm">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 mx-auto rounded-full bg-emerald-50 text-emerald-900 flex items-center justify-center">
            {done && mode === 'request' ? <MailCheck className="w-5 h-5" /> : <KeyRound className="w-5 h-5" />}
          </div>
          <h1 className="font-editorial text-2xl font-bold text-stone-900">
            {mode === 'request' ? t.auth.resetTitle : t.auth.newPasswordTitle}
          </h1>
          {mode === 'request' && !done && <p className="text-stone-500">{t.auth.resetSubtitle}</p>}
        </div>

        {done ? (
          <div className="space-y-4 text-center">
            <p className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-emerald-900">
              {mode === 'request' ? t.auth.resetSent : t.auth.passwordChanged}
            </p>
            <button
              type="button"
              onClick={() => onNavigate(mode === 'update' && user ? '/' : '/login')}
              className="text-xs font-semibold text-emerald-900 underline"
            >
              {mode === 'update' && user ? t.common.backToHome : t.auth.backToLogin}
            </button>
          </div>
        ) : missingSession ? (
          <div className="space-y-4 text-center">
            <p className="p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-900">{t.common.error}</p>
            <button type="button" onClick={() => onNavigate('/forgot-password')} className="text-xs font-semibold text-emerald-900 underline">
              {t.auth.resetSend}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'request' ? (
              <div>
                <label className="block text-stone-700 font-medium mb-1">{t.auth.emailLabel}</label>
                <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">{t.auth.newPassword}</label>
                  <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">{t.auth.confirmPassword}</label>
                  <input type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} />
                </div>
              </>
            )}

            {error && <p role="alert" className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-md">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-white bg-emerald-900 hover:bg-emerald-800 rounded-md transition-all active:scale-[0.98] disabled:opacity-70"
            >
              {submitting ? t.common.loading : mode === 'request' ? t.auth.resetSend : t.auth.savePassword}
            </button>
            <div className="text-center">
              <button type="button" onClick={() => onNavigate('/login')} className="text-xs text-stone-500 hover:text-emerald-900">
                {t.auth.backToLogin}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
