'use client';

import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Link from 'next/link';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';

interface LikeButtonProps {
  postId: string;
  initialCount: number;
}

export const LikeButton: React.FC<LikeButtonProps> = ({ postId, initialCount }) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const lp = useLocalePath();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);

  // Real "have I liked this?" state comes from the database for the signed-in user
  // (it used to come from a localStorage flag that anyone could fake or that went stale).
  useEffect(() => {
    let active = true;
    setCount(initialCount);
    setNeedsLogin(false);
    if (user) {
      api.hasLiked(postId).then((v) => active && setLiked(v)).catch(() => {});
    } else {
      setLiked(false);
    }
    return () => {
      active = false;
    };
  }, [postId, user?.id, initialCount]);

  const handleToggle = async () => {
    if (loading) return;
    if (!user) {
      setNeedsLogin(true); // likes are tied to an account; guests cannot like
      return;
    }
    setLoading(true);
    try {
      const res = await api.toggleLike(postId);
      setLiked(res.liked);
      setCount(res.count);
    } catch (e: any) {
      if (e?.message === 'AUTH_REQUIRED') setNeedsLogin(true);
      else console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleToggle}
        disabled={loading}
        aria-pressed={liked}
        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium border transition-all ${
          liked
            ? 'bg-rose-50 text-rose-700 border-rose-200'
            : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
        }`}
      >
        <Heart className={`w-4 h-4 transition-transform ${liked ? 'fill-rose-600 text-rose-600 scale-110' : ''}`} />
        <span className="tabular-nums font-semibold">{count}</span>
      </button>
      {needsLogin && (
        <Link href={lp('/login')} rel="nofollow" className="text-[12.5px] text-emerald-900 font-semibold underline">
          {t.post.loginToLike}
        </Link>
      )}
    </div>
  );
};
