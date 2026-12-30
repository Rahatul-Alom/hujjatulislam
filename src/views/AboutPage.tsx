'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { ABOUT_SETTING_KEY, normalizeAbout, pickAbout, type AboutSetting } from '../lib/aboutPage';
import { renderPostContent } from '../lib/postContent';
import { CrescentStar } from '../components/layout/BrandMark';

/** "আমাদের সম্পর্কে": the text comes from Admin → আমাদের সম্পর্কে (site_settings.about_page). */
export const AboutPage: React.FC<{ initial: AboutSetting | null }> = ({ initial }) => {
  const { language, t } = useLanguage();
  const [setting, setSetting] = useState<AboutSetting | null>(initial);

  // the page is cached for a few minutes: fetch the latest text so an admin edit shows at once
  useEffect(() => {
    let alive = true;
    api
      .getSiteSetting(ABOUT_SETTING_KEY)
      .then((v) => {
        const n = normalizeAbout(v);
        if (alive && n) setSetting(n);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const page = pickAbout(setting, language);
  const body = useMemo(() => renderPostContent(page.body), [page.body]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-20 space-y-10">
      <div className="border-b border-stone-200 pb-6 space-y-3">
        <span className="inline-flex items-center gap-2 text-emerald-800">
          <CrescentStar className="w-6 h-6 text-amber-500" />
          <span className="text-sm font-semibold">{t.brandName}</span>
        </span>
        <h1 lang={page.lang} dir="auto" className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900 leading-tight">
          {page.title || t.nav.about}
        </h1>
      </div>

      <div lang={page.lang} className="prose-reading font-sans text-stone-700 space-y-6 text-base sm:text-lg leading-relaxed">
        {body}
      </div>
    </div>
  );
};
