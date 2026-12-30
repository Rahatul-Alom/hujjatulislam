'use client';

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { User, Shield, Mail, Calendar, LogOut } from 'lucide-react';

interface ProfilePageProps {
  onNavigate: (path: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate }) => {
  const { profile, isAdmin, signOut, toggleDemoAdmin } = useAuth();
  const { t } = useLanguage();

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto py-24 px-4 text-center space-y-4">
        <h2 className="font-editorial text-2xl font-bold text-stone-900">
          Please sign in to view your profile
        </h2>
        <button
          onClick={() => onNavigate('/login')}
          className="px-4 py-2 bg-emerald-900 text-white rounded-md text-xs font-semibold"
        >
          {t.nav.login}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="border-b border-stone-200 pb-4">
        <span className="text-xs uppercase tracking-widest text-emerald-900 font-semibold font-sans">
          Account Governance
        </span>
        <h1 className="font-editorial text-3xl font-bold text-stone-900">
          {t.auth.profileTitle}
        </h1>
      </div>

      <div className="bg-white border border-stone-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="w-20 h-20 rounded-full object-cover border-2 border-emerald-900"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-emerald-900 text-stone-100 flex items-center justify-center font-bold text-2xl font-editorial">
              {profile.full_name.charAt(0)}
            </div>
          )}

          <div className="text-center sm:text-left space-y-1">
            <h2 className="font-editorial text-2xl font-bold text-stone-900">
              {profile.full_name}
            </h2>
            <p className="text-xs text-stone-500 font-sans flex items-center justify-center sm:justify-start gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              <span>{profile.email}</span>
            </p>
            <div className="pt-2 flex items-center justify-center sm:justify-start gap-2">
              <span className="px-2.5 py-0.5 rounded-xs text-[12.5px] font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-200">
                {isAdmin ? t.auth.adminBadge : t.auth.userBadge}
              </span>
              <button
                onClick={toggleDemoAdmin}
                className="text-xs text-amber-800 underline hover:text-amber-900"
              >
                Switch Role ({isAdmin ? 'to Reader' : 'to Admin'})
              </button>
            </div>
          </div>
        </div>

        {profile.bio && (
          <div className="pt-4 border-t border-stone-100 text-xs sm:text-sm text-stone-600 leading-relaxed">
            <span className="font-semibold text-stone-900 block mb-1">Scholarship Bio:</span>
            <p>{profile.bio}</p>
          </div>
        )}

        <div className="pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
          {isAdmin && (
            <button
              onClick={() => onNavigate('/admin')}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-950 text-white rounded-md text-xs font-semibold hover:bg-emerald-900 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Go to Admin Dashboard</span>
            </button>
          )}

          <button
            onClick={() => {
              signOut();
              onNavigate('/');
            }}
            className="flex items-center gap-2 px-4 py-2 bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-700 rounded-md text-xs font-medium border border-stone-200 transition-colors ml-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.nav.logout}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
