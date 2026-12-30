'use client';

import React, { useState, useEffect } from 'react';
import { Comment } from '../../types/database';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Link from 'next/link';
import { useLanguage, useLocalePath } from '../../context/LanguageContext';
import { Send, User as UserIcon } from 'lucide-react';

interface CommentSectionProps {
  postId: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ postId }) => {
  const { user, profile } = useAuth();
  const { t, language } = useLanguage();
  const lp = useLocalePath();
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.getComments(postId).then((c) => active && setComments(c));
    return () => {
      active = false;
    };
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !user || submitting) return;

    setSubmitting(true);
    setError('');
    try {
      const newComment = await api.addComment(postId, user.id, content, profile);
      setComments((prev) => [newComment, ...prev]);
      setContent('');
    } catch (err: any) {
      console.error(err);
      // the real reason (rate limit, not signed in, ...) instead of silently pretending it worked
      setError(/too many/i.test(err?.message || '') ? err.message : t.post.commentFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="pt-10 border-t border-stone-200 space-y-8">
      <div>
        <h3 className="font-editorial text-2xl font-bold text-stone-900">
          {t.post.commentsTitle}
        </h3>
        <span className="text-xs text-stone-500 font-sans">
          {comments.length} {t.post.reflections}
        </span>
      </div>

      {/* Comment Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-medium text-stone-700">
            {t.post.leaveComment}
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.post.commentPlaceholder}
            rows={3}
            required
            maxLength={1000}
            className="w-full p-3.5 text-sm bg-white border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 transition-colors shadow-2xs resize-none"
          />
          {error && (
            <p role="alert" className="text-xs text-rose-700">
              {error}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !content.trim()}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 disabled:opacity-50 rounded-md shadow-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t.post.submitComment}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="p-4 bg-stone-100 rounded-md text-xs text-stone-600 flex items-center justify-between">
          <span>{t.post.loginToComment}</span>
          <Link href={lp('/login')} rel="nofollow" className="text-emerald-900 font-semibold underline">
            {t.nav.login}
          </Link>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div
            key={comment.id}
            className="p-4 bg-white border border-stone-200/80 rounded-md space-y-2 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-600 text-xs">
                  <UserIcon className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-semibold text-stone-800">
                  {comment.user?.full_name || 'Reader'}
                </span>
              </div>
              <span className="text-[12.5px] text-stone-400">
                {new Date(comment.created_at).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-sans">
              {comment.content}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
