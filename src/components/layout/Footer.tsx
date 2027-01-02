'use client';

import React from 'react';
import { Phone, Mail } from 'lucide-react';
import { telHref, useSiteContact } from '../../lib/siteContact';
import Link from 'next/link';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';
import { TOOLS } from '../../lib/islamic/tools';
import { NAV_FLAGS } from '../../lib/navConfig';
import { BrandMark } from './BrandMark';

export const Footer: React.FC = () => {
  const { t, language } = useLanguage();
  const lp = useLocalePath();

  // contact details come from Admin → ওয়েবসাইট সেটিংস
  const contact = useSiteContact();

  return (
    <footer role="contentinfo" className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-stone-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Subtle decorative geometric bar */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <div className="h-px bg-stone-700 w-24 sm:w-36" />
          <span className="text-amber-500/70 text-sm">۞</span>
          <div className="h-px bg-stone-700 w-24 sm:w-36" />
        </div>

        <div className={`grid grid-cols-2 gap-10 mb-12 ${NAV_FLAGS.tools ? 'md:grid-cols-5' : 'md:grid-cols-4'}`}>
          
          {/* Brand & Purpose */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandMark size="sm" />
              <span className="font-editorial text-2xl font-bold tracking-tight text-stone-100">
                {t.brandName}
              </span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed max-w-md">
              {t.footer.description}
            </p>
            <div className="space-y-2.5 pt-2">
              {/* <p>﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾ — طه: ١١٤</p> */}
              {language !== 'ar' && (
                <p className="text-base sm:text-[17px] font-semibold text-stone-200 leading-snug">
                  {language === 'bn' ? 'পরিচালক ও সম্পাদক: মাওলানা মুফতী নাজমুল হুদা ফরাজী' : 'Director and Editor: Maulana Mufti Nazmul Huda Farazi'}
                </p>
              )}
              {(contact.phone || contact.email) && (
                <ul data-no-autotranslate className="space-y-1.5 text-[15px] text-stone-300">
                  {contact.phone && (
                    <li>
                      <a href={telHref(contact.phone)} dir="ltr" className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors">
                        <Phone className="w-4 h-4 text-amber-400/80 shrink-0" />
                        <span className="tabular-nums">{contact.phone}</span>
                      </a>
                    </li>
                  )}
                  {contact.email && (
                    <li>
                      <a href={`mailto:${contact.email}`} dir="ltr" className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors break-all">
                        <Mail className="w-4 h-4 text-amber-400/80 shrink-0" />
                        <span>{contact.email}</span>
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-stone-400">
              {t.footer.quickLinks}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={lp('/')} className="hover:text-amber-300 transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href={lp('/blog')} className="hover:text-amber-300 transition-colors">
                  {t.nav.articles}
                </Link>
              </li>
              <li>
                <Link href={lp('/categories')} className="hover:text-amber-300 transition-colors">
                  {t.nav.categories}
                </Link>
              </li>
              <li>
                <Link href={lp('/about')} className="hover:text-amber-300 transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href={lp('/contact')} className="hover:text-amber-300 transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Islamic tools — hidden for now, switch on in src/lib/navConfig.ts */}
          {NAV_FLAGS.tools && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-stone-400">
                <Link href={lp('/tools')} className="hover:text-amber-300 transition-colors">{t.nav.tools}</Link>
              </h4>
              <ul className="space-y-2 text-sm">
                {TOOLS.map((tool) => (
                  <li key={tool.key}>
                    <Link href={lp(tool.path)} className="hover:text-amber-300 transition-colors">
                      {tool.title(t, language)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Legal & Governance */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-stone-400">
              {t.footer.legal}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={lp('/privacy')} className="hover:text-amber-300 transition-colors">
                  {t.footer.privacyPolicy}
                </Link>
              </li>
              <li>
                <Link href={lp('/terms')} className="hover:text-amber-300 transition-colors">
                  {t.footer.termsOfService}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-stone-800 text-xs text-stone-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>{t.footer.copyright}</p>
          <div className="flex items-center gap-4 text-stone-400 font-bold">
            {/* <span>Veritas & Sanctitas</span>
            <span>·</span> */}
            <span>DEVELOPED BY: <a target='_blanck' href="https://rahatul-alom.vercel.app/">RAHAT</a></span>
            <span>·</span>
            <span>Tri-lingual (BN · AR · EN)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
