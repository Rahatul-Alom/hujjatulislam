'use client';

import React, { useEffect, useState } from 'react';
import { barHeightPct, formatChange } from '../../lib/analytics';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Post } from '../../types/database';
import { STAR_PATTERN } from '../home/HomeHero';
import {
  ArrowRight,
  BookOpen,
  Eye,
  FileText,
  FolderTree,
  Heart,
  Loader2,
  MessageCircleQuestion,
  PlusCircle,
  Settings,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { AdminView } from './AdminSidebar';

interface DashboardOverviewProps {
  onNavigateView: (view: AdminView) => void;
  onEditPost: (post: Post) => void;
}

const bn = (n: number | undefined | null) => Number(n || 0).toLocaleString('bn-BD');

const STATUS: Record<string, { label: string; cls: string }> = {
  published: { label: 'প্রকাশিত', cls: 'bg-emerald-50 text-emerald-700' },
  draft: { label: 'খসড়া', cls: 'bg-stone-100 text-stone-600' },
  scheduled: { label: 'নির্ধারিত', cls: 'bg-sky-50 text-sky-700' },
  archived: { label: 'আর্কাইভ', cls: 'bg-amber-50 text-amber-700' },
};

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ onNavigateView, onEditPost }) => {
  const { profile } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    api.getAnalyticsSummary().then(setStats).catch(() => setStats({}));
    api
      .getAllAdminPosts()
      .then((res) => setPosts(res.slice(0, 6)))
      .catch(() => {});
  }, []);

  if (!stats) {
    return (
      <div className="py-24 flex justify-center text-stone-400">
        <Loader2 className="w-7 h-7 animate-spin" />
      </div>
    );
  }

  const trend: any[] = stats.dailyTrend || [];
  const maxVisitors = Math.max(0, ...trend.map((d: any) => d.visitors));
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'শুভ সকাল' : hour < 17 ? 'শুভ দুপুর' : 'শুভ সন্ধ্যা';

  const kpis = [
    {
      label: 'মোট প্রবন্ধ',
      value: bn(stats.totalPosts),
      sub: `${bn(stats.publishedPosts)} প্রকাশিত · ${bn(stats.draftPosts)} খসড়া`,
      icon: FileText,
      tone: 'from-emerald-500 to-emerald-700',
    },
    { label: 'মোট পাঠ', value: bn(stats.totalViews), sub: 'সব প্রবন্ধ মিলিয়ে', icon: Eye, tone: 'from-sky-500 to-sky-700' },
    {
      label: 'আজকের ভিজিটর',
      value: bn(stats.visitorsToday),
      sub: `এই সপ্তাহে ${bn(stats.visitorsWeek)}`,
      icon: Users,
      tone: 'from-amber-400 to-amber-600',
    },
    {
      label: 'পাঠক সম্পৃক্ততা',
      value: bn(stats.totalLikes),
      sub: `লাইক · ${bn(stats.totalComments)} মন্তব্য`,
      icon: Heart,
      tone: 'from-rose-500 to-rose-700',
    },
  ];

  const shortcuts: { view: AdminView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { view: 'qa', label: 'প্রশ্নের উত্তর দিন', icon: MessageCircleQuestion },
    { view: 'hadith', label: 'হাদীছ শরীফ সংকলন', icon: BookOpen },
    { view: 'categories', label: 'বিভাগ ও ছবি', icon: FolderTree },
    { view: 'users', label: 'ব্যবহারকারী', icon: Users },
    { view: 'settings', label: 'সেটিংস ও চ্যাট', icon: Settings },
  ];

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* welcome */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-900 to-emerald-950 text-white p-6 sm:p-8 shadow-xl shadow-emerald-950/15">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: STAR_PATTERN, backgroundSize: '64px 64px' }} />
        <div aria-hidden="true" className="absolute -top-24 -end-24 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-amber-300 font-semibold">{greet} 👋</p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold">আসসালামু আলাইকুম, {profile?.full_name?.split('/')[0]?.trim() || 'অ্যাডমিন'}</h2>
            <p className="text-emerald-100/75 text-sm sm:text-base">আজকের ওয়েবসাইটের সংক্ষিপ্ত অবস্থা এক নজরে দেখুন।</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView('post_new')}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 text-emerald-950 font-bold hover:bg-amber-300 shadow-lg shadow-black/20 transition-colors"
          >
            <PlusCircle className="w-5 h-5" /> নতুন প্রবন্ধ লিখুন
          </button>
        </div>
      </section>

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
        {kpis.map(({ label, value, sub, icon: Icon, tone }) => (
          <div key={label} className="relative overflow-hidden bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <p className="text-[12.5px] sm:text-sm text-stone-500 font-medium">{label}</p>
                <p className="text-2xl sm:text-3xl font-bold text-stone-900 tabular-nums">{value}</p>
              </div>
              <span className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${tone} text-white flex items-center justify-center shadow-md shrink-0`}>
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </span>
            </div>
            <p className="mt-2 text-[12.5px] text-stone-500 truncate">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* trend */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-editorial text-lg sm:text-xl font-bold text-stone-900">সাপ্তাহিক ভিজিটর</h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[12.5px] font-semibold">
              <TrendingUp className="w-3.5 h-3.5" /> {formatChange(stats.visitorsChangePct ?? null)}
            </span>
          </div>
          {trend.length ? (
            <div className="h-52 pt-4 flex items-end justify-between gap-2 sm:gap-3">
              {trend.map((d: any, i: number) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[11.5px] text-stone-500 tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">{bn(d.visitors)}</span>
                  <div
                    style={{ height: `${Math.max(3, barHeightPct(d.visitors, maxVisitors))}%` }}
                    className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-emerald-800 to-emerald-500 group-hover:from-amber-500 group-hover:to-amber-300 transition-colors"
                  />
                  <span className="text-[12.5px] text-stone-500 font-medium">{d.day}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-stone-400">এখনো কোনো ভিজিটর তথ্য নেই।</p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-stone-500 border-t border-stone-100 pt-3">
            <span>সর্বোচ্চ দিন: {stats.peakDay || '—'}</span>
            <span>এই মাসে মোট: {bn(stats.visitorsMonth)}</span>
          </div>
        </section>

        {/* recent posts */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-lg sm:text-xl font-bold text-stone-900">সাম্প্রতিক প্রবন্ধ</h3>
            <button type="button" onClick={() => onNavigateView('posts')} className="inline-flex items-center gap-1 text-sm text-emerald-800 font-semibold hover:underline">
              সব দেখুন <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
          {posts.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-400">এখনো কোনো প্রবন্ধ নেই।</p>
          ) : (
            <ul className="space-y-1">
              {posts.map((post) => {
                const title = post.translations?.bn?.title || post.translations?.en?.title || post.translations?.ar?.title || post.slug;
                const st = STATUS[post.status] || STATUS.draft;
                return (
                  <li key={post.id}>
                    <button
                      type="button"
                      onClick={() => onEditPost(post)}
                      className="w-full text-start p-2.5 rounded-xl hover:bg-stone-50 flex items-center gap-3 transition-colors"
                    >
                      <span className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-stone-800 truncate">{title}</span>
                        <span className="flex items-center gap-2 text-[11.5px] text-stone-400 mt-0.5">
                          <span className={`px-1.5 py-0.5 rounded-md font-semibold ${st.cls}`}>{st.label}</span>
                          <span className="tabular-nums flex items-center gap-1">
                            <Eye className="w-3 h-3" /> {bn(post.view_count)}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* shortcuts */}
      <section className="space-y-3">
        <h3 className="font-editorial text-lg font-bold text-stone-900">দ্রুত কাজ</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {shortcuts.map(({ view, label, icon: Icon }) => (
            <button
              key={view}
              type="button"
              onClick={() => onNavigateView(view)}
              className="group flex flex-col items-start gap-3 p-4 rounded-2xl bg-white border border-stone-200/80 shadow-sm hover:border-emerald-700/40 hover:shadow-md transition-all text-start"
            >
              <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 group-hover:bg-emerald-800 group-hover:text-amber-200 flex items-center justify-center transition-colors">
                <Icon className="w-5 h-5" />
              </span>
              <span className="text-sm font-semibold text-stone-800">{label}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
