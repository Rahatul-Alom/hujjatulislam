'use client';

import React, { useEffect, useRef, useState } from 'react';

type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src?: string | null };

/**
 * Post cover image that falls back to a quiet geometric placeholder when the URL is empty
 * or the file is gone (e.g. a deleted Unsplash photo) instead of showing a broken-image icon.
 */
export const CoverImage: React.FC<Props> = ({ src, className = '', alt = '', ...rest }) => {
  const [failed, setFailed] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setFailed(!src);
    // the error may have fired before hydration attached onError
    const img = ref.current;
    if (src && img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} relative flex items-center justify-center bg-emerald-950 text-amber-200/80`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #fcd34d 0 1px, transparent 1px 18px), repeating-linear-gradient(-45deg, #fcd34d 0 1px, transparent 1px 18px)',
          }}
        />
        <span aria-hidden="true" className="relative font-arabic text-5xl">۞</span>
      </div>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src!} alt={alt} className={className} onError={() => setFailed(true)} {...rest} />;
};
