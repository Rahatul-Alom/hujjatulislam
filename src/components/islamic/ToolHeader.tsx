'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';

interface Props {
  glyph: string;
  title: string;
  subtitle: string;
  /** small line above the title */
  kicker?: string;
  children?: React.ReactNode;
}

/** Consistent hero for the Islamic tool pages. */
export const ToolHeader: React.FC<Props> = ({ glyph, title, subtitle, kicker, children }) => {
  const { t } = useLanguage();
  const lp = useLocalePath();
  return (
    <section className="relative overflow-hidden bg-emerald-950 text-stone-100">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, #fcd34d 0 1px, transparent 1px 22px), repeating-linear-gradient(-45deg, #fcd34d 0 1px, transparent 1px 22px)',
        }}
      />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Link
          href={lp('/tools')}
          className="inline-flex items-center gap-1 text-xs text-emerald-200/80 hover:text-amber-200 transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          {t.nav.tools}
        </Link>
        <div className="flex items-start gap-4 sm:gap-5 anim-fade-up">
          <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-md bg-amber-400/10 border border-amber-300/30 text-amber-200 flex items-center justify-center font-arabic text-3xl sm:text-4xl">
            {glyph}
          </div>
          <div className="space-y-2 min-w-0">
            {kicker && <p className="text-[12.5px] uppercase tracking-[0.2em] text-amber-300/90 font-semibold">{kicker}</p>}
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold leading-tight">{title}</h1>
            <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed max-w-2xl">{subtitle}</p>
          </div>
        </div>
        {children && <div className="mt-8 anim-fade-up" style={{ animationDelay: '120ms' }}>{children}</div>}
      </div>
    </section>
  );
};
