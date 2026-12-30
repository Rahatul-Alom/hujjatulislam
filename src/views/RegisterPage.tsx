'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { BrandMark } from '../components/layout/BrandMark';
import { GoogleSignIn, readNextPath } from '../components/auth/GoogleSignIn';

interface RegisterPageProps {
  onNavigate: (path: string) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {
  const { signUp } = useAuth();
  const { t } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    const res = await signUp(email, password, fullName);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else if (res.needsConfirmation) {
      // E-mail confirmation is enabled: the account exists but is not logged in yet.
      setNotice('আপনার ইমেইলে একটি কনফার্মেশন লিংক পাঠানো হয়েছে। লিংকে ক্লিক করে অ্যাকাউন্ট সক্রিয় করুন, তারপর লগইন করুন। (Check your inbox to confirm your e-mail, then sign in.)');
    } else {
      onNavigate(readNextPath());
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 border border-stone-200/90 rounded-sm shadow-xs">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandMark size="lg" />
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900">
            {t.auth.registerTitle}
          </h2>
          <p className="text-xs text-stone-500">
            {t.auth.registerSubtitle}
          </p>
        </div>

        {notice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-md" role="status">
            {notice}
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-md">
            {error}
          </div>
        )}

        <GoogleSignIn />

        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-stone-700 font-medium mb-1">
              {t.auth.fullNameLabel}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              maxLength={100}
              autoComplete="name"
              className="w-full px-3.5 py-2.5 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 transition-colors"
              placeholder="আহমদ করিম / Ahmad Karim"
            />
          </div>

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
              placeholder="reader@domain.com"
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
              minLength={8}
              maxLength={72}
              className="w-full px-3.5 py-2.5 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-white bg-emerald-900 hover:bg-emerald-800 rounded-md transition-colors shadow-xs"
          >
            {submitting ? t.common.loading : t.auth.registerBtn}
          </button>
        </form>

        <div className="pt-4 border-t border-stone-100 text-center">
          <button
            onClick={() => onNavigate(`/login${readNextPath() === '/' ? '' : `?next=${readNextPath()}`}`)}
            className="text-xs text-stone-600 hover:text-emerald-900 transition-colors"
          >
            {t.auth.hasAccount}
          </button>
        </div>
      </div>
    </div>
  );
};
