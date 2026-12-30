'use client';

import React, { useEffect, useRef } from 'react';

/** Thin bar at the top of the window that fills while the article is read. No dependencies, ~0 cost. */
export const ReadingProgress: React.FC = () => {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden="true" className="fixed top-0 inset-x-0 h-[3px] z-50 pointer-events-none">
      <div
        ref={bar}
        className="h-full origin-left rtl:origin-right bg-gradient-to-r from-emerald-800 via-amber-500 to-emerald-800"
        style={{ transform: 'scaleX(0)', transition: 'transform 80ms linear' }}
      />
    </div>
  );
};
