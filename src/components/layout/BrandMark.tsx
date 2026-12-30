import React from 'react';

/** Crescent and star (the site's logo mark). Paths are plain geometry, so it works in server and client components. */
export const CRESCENT_PATH = 'M16.008 8.166A12 12 0 1 0 29.108 24.542A10.5 10.5 0 0 1 16.008 8.166Z';
export const STAR_PATH =
  'M29 7.4L30.117 10.463L33.375 10.579L30.807 12.587L31.704 15.721L29 13.9L26.296 15.721L27.193 12.587L24.625 10.579L27.883 10.463Z';

export const CrescentStar: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
    <path d={CRESCENT_PATH} />
    <path d={STAR_PATH} />
  </svg>
);

/** The logo tile: crescent and star on an emerald square. */
export const BrandMark: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({ size = 'md', className = '' }) => {
  const box = size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-10 h-10 rounded-xl';
  const icon = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-9 h-9' : 'w-7 h-7';
  return (
    <span
      className={`relative ${box} shrink-0 bg-gradient-to-br from-emerald-700 to-emerald-950 text-amber-300 flex items-center justify-center shadow-md ring-2 ring-amber-300/40 ${className}`}
    >
      <CrescentStar className={icon} />
    </span>
  );
};
