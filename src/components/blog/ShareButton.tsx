'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Share2, Check, Copy } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface ShareButtonProps {
  title: string;
}

const NETWORKS: { name: string; color: string; href: (url: string, title: string) => string }[] = [
  { name: 'WhatsApp', color: 'hover:text-[#128C7E]', href: (u, t) => `https://wa.me/?text=${encodeURIComponent(`${t}\n${u}`)}` },
  { name: 'Facebook', color: 'hover:text-[#1877F2]', href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
  { name: 'Telegram', color: 'hover:text-[#229ED9]', href: (u, t) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { name: 'X', color: 'hover:text-black', href: (u, t) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
];

export const ShareButton: React.FC<ShareButtonProps> = ({ title }) => {
  const { t, direction } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked */
    }
  };

  const handleShare = async () => {
    // phones: the system share sheet; desktop: our own menu
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title, url: window.location.href });
      } catch (err: any) {
        if (err?.name !== 'AbortError') setOpen(true); // cancelled = do nothing
      }
      return;
    }
    setOpen((v) => !v);
  };

  const url = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div ref={box} className="relative inline-block">
      <button
        type="button"
        onClick={handleShare}
        aria-expanded={open}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-stone-600 bg-white border border-stone-200 hover:bg-stone-50 transition-colors active:scale-95"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-emerald-700 font-medium">{t.post.linkCopied}</span>
          </>
        ) : (
          <>
            <Share2 className="w-3.5 h-3.5 text-stone-500" />
            <span>{t.post.shareArticle}</span>
          </>
        )}
      </button>

      {open && (
        <div
          className={`anim-slide-down absolute bottom-full mb-2 w-44 bg-white border border-stone-200 rounded-md shadow-lg py-1 z-30 text-xs ${
            direction === 'rtl' ? 'left-0' : 'right-0'
          }`}
        >
          {NETWORKS.map((n) => (
            <a
              key={n.name}
              href={n.href(url, title)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className={`block px-3 py-2 text-stone-700 hover:bg-stone-50 ${n.color}`}
            >
              {n.name}
            </a>
          ))}
          <div className="border-t border-stone-100 my-1" />
          <button
            type="button"
            onClick={() => {
              copy();
              setOpen(false);
            }}
            className="w-full text-start px-3 py-2 text-stone-700 hover:bg-stone-50 flex items-center gap-2"
          >
            <Copy className="w-3.5 h-3.5 text-stone-400" />
            {t.post.copyLink}
          </button>
        </div>
      )}
    </div>
  );
};
