'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { barHeightPct, formatChange } from '../../lib/analytics';
import { BarChart3, TrendingUp, Globe, Eye, Users } from 'lucide-react';

export const AnalyticsDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.getAnalyticsSummary().then(setStats);
  }, []);

  if (!stats) return null;

  const maxViews = Math.max(0, ...stats.dailyTrend.map((d: any) => d.views));
  const langNames: Record<string, string> = { bn: 'বাংলা (Bengali)', en: 'English', ar: 'العربية (Arabic)' };
  const langColors: Record<string, string> = { bn: 'bg-emerald-900', en: 'bg-amber-600', ar: 'bg-emerald-700' };

  return (
    <div className="space-y-8">
      <div className="border-b border-stone-200 pb-4">
        <h1 className="font-editorial text-2xl font-bold text-stone-900">
          ওয়েবসাইট ভিজিটর ও পাঠক অ্যানালিটিক্স
        </h1>
        <p className="text-xs text-stone-500 font-sans">
          কুকি ছাড়া গণনা: একজন মানুষ দিনে একবারই ভিজিটর হিসেবে গোনা হয়; বট, অ্যাডমিন ও ৩ সেকেন্ডের কম দেখা পাতা গোনা হয় না। দিন বাংলাদেশ সময় অনুযায়ী।
        </p>
      </div>

      {/* Visitor Breakdown Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-stone-200 rounded-sm shadow-2xs space-y-1">
          <span className="text-[12.5px] text-stone-500 uppercase tracking-wider font-semibold">Today's Visitors</span>
          <div className="text-2xl font-bold text-stone-900 tabular-nums">{stats.visitorsToday}</div>
          <span className="text-[12.5px] text-stone-400">Unique browsers today</span>
        </div>

        <div className="p-4 bg-white border border-stone-200 rounded-sm shadow-2xs space-y-1">
          <span className="text-[12.5px] text-stone-500 uppercase tracking-wider font-semibold">This Week</span>
          <div className="text-2xl font-bold text-stone-900 tabular-nums">{stats.visitorsWeek.toLocaleString()}</div>
          <span className={`text-[12.5px] font-semibold ${stats.visitorsChangePct !== null && stats.visitorsChangePct < 0 ? 'text-rose-700' : 'text-emerald-800'}`}>
            {formatChange(stats.visitorsChangePct ?? null)}
          </span>
        </div>

        <div className="p-4 bg-white border border-stone-200 rounded-sm shadow-2xs space-y-1">
          <span className="text-[12.5px] text-stone-500 uppercase tracking-wider font-semibold">This Month</span>
          <div className="text-2xl font-bold text-stone-900 tabular-nums">{stats.visitorsMonth.toLocaleString()}</div>
          <span className="text-[12.5px] text-stone-400">গত ৩০ দিনে প্রতিদিনের ভিজিটরের যোগফল</span>
        </div>

        <div className="p-4 bg-white border border-stone-200 rounded-sm shadow-2xs space-y-1">
          <span className="text-[12.5px] text-stone-500 uppercase tracking-wider font-semibold">Total Post Reads</span>
          <div className="text-2xl font-bold text-stone-900 tabular-nums">{stats.totalViews.toLocaleString()}</div>
          <span className="text-[12.5px] text-stone-400">All-time article reads · {stats.pageViewsWeek?.toLocaleString?.() ?? 0} page views this week</span>
        </div>
      </div>

      {/* Language Breakdown & Traffic Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Weekly Trend Bar Chart */}
        <div className="lg:col-span-8 bg-white p-6 border border-stone-200 rounded-sm shadow-2xs space-y-4">
          <h3 className="font-editorial text-lg font-bold text-stone-900">
            ৭ দিনের পেজ ভিউ (7-Day Page Views)
          </h3>
          <div className="h-56 pt-6 flex items-end justify-between gap-4 px-2 border-b border-stone-200">
            {stats.dailyTrend.map((d: any, i: number) => {
              const heightPct = barHeightPct(d.views, maxViews);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="text-[11.5px] text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    {d.views} views · {d.visitors} visitors
                  </div>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[32px] bg-emerald-900 hover:bg-emerald-800 rounded-xs transition-all"
                  />
                  <span className="text-xs text-stone-500 font-medium">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Language Share */}
        <div className="lg:col-span-4 bg-white p-6 border border-stone-200 rounded-sm shadow-2xs space-y-4">
          <h3 className="font-editorial text-lg font-bold text-stone-900">
            ভাষাভিত্তিক পাঠক বিন্যাস
          </h3>
          <div className="space-y-4 pt-2">
            {(stats.languageShare || []).length === 0 && (
              <p className="text-xs text-stone-400">No visitor data yet.</p>
            )}
            {(stats.languageShare || []).map((l: any) => (
              <div key={l.language}>
                <div className="flex justify-between text-xs font-semibold text-stone-700 mb-1">
                  <span>{langNames[l.language] || l.language}</span>
                  <span className="tabular-nums">{l.pct}%</span>
                </div>
                <div className="w-full bg-stone-100 h-2 rounded-xs overflow-hidden">
                  <div className={`${langColors[l.language] || 'bg-stone-500'} h-full`} style={{ width: `${l.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <p className="text-[12.5px] text-stone-400 leading-relaxed pt-2 border-t border-stone-100">
            গত ৩০ দিনে কোন ভাষায় সাইট পড়া হয়েছে (প্রতিদিনের ভিজিটর ধরে)। কোনো IP ঠিকানা বা কুকি রাখা হয় না; প্রতিদিন বদলানো একটি গোপন সল্ট দিয়ে বেনামি হ্যাশ বানানো হয়।
          </p>
        </div>
      </div>
    </div>
  );
};
