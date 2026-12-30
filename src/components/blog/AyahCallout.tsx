'use client';

import React from 'react';

interface AyahCalloutProps {
  arabicText: string;
  translationText: string;
  reference: string;
}

export const AyahCallout: React.FC<AyahCalloutProps> = ({
  arabicText,
  translationText,
  reference,
}) => {
  return (
    <figure className="my-8 p-6 sm:p-8 bg-stone-100/70 border-l-3 border-emerald-900 rounded-xs space-y-4 shadow-2xs">
      {/* Arabic Ayah in Large Calligraphic Amiri */}
      <div
        dir="rtl"
        className="font-arabic text-xl sm:text-2xl text-emerald-950 leading-[2.2] tracking-wide"
      >
        « {arabicText} »
      </div>

      {/* Translation & Exegesis */}
      <blockquote className="font-editorial text-base sm:text-lg text-stone-700 italic leading-relaxed">
        "{translationText}"
      </blockquote>

      {/* Reference Citation */}
      <figcaption className="text-xs font-sans uppercase tracking-widest text-stone-500 font-medium">
        — {reference}
      </figcaption>
    </figure>
  );
};
