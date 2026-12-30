'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Comment } from '../../types/database';
import { Check, X, Trash2, MessageSquare, User } from 'lucide-react';

export const CommentModeration: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);

  const loadComments = () => {
    api.getAdminComments().then(setComments);
  };

  useEffect(() => {
    loadComments();
  }, []);

  const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await api.updateCommentStatus(id, status);
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    } catch (err: any) {
      alert(err?.message || 'আপডেট করা যায়নি।');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('আপনি কি মন্তব্যটি মুছে ফেলতে চান?')) {
      try {
        await api.deleteComment(id);
        setComments((prev) => prev.filter((c) => c.id !== id));
      } catch (err: any) {
        alert(err?.message || 'মুছে ফেলা যায়নি।');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-stone-200 pb-4">
        <h1 className="font-editorial text-2xl font-bold text-stone-900">
          পাঠক মন্তব্য নিয়ন্ত্রণ (Comment Moderation)
        </h1>
        <p className="text-xs text-stone-500 font-sans">
          Review, approve, reject, or purge reader reflections to preserve scholarly and ethical decorum.
        </p>
      </div>

      <div className="bg-white border border-stone-200 rounded-sm overflow-hidden shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase tracking-wider font-semibold">
            <tr>
              <th className="py-3 px-4">মন্তব্যকারী (User)</th>
              <th className="py-3 px-4">মন্তব্যের বিষয়বস্তু (Content)</th>
              <th className="py-3 px-4">স্ট্যাটাস</th>
              <th className="py-3 px-4">তারিখ</th>
              <th className="py-3 px-4 text-right">কার্যক্রম</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {comments.map((c) => (
              <tr key={c.id} className="hover:bg-stone-50/60 transition-colors">
                <td className="py-3.5 px-4 font-semibold text-stone-900 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-stone-400" />
                    <span>{c.user?.full_name || 'Reader'}</span>
                  </div>
                </td>

                <td className="py-3.5 px-4 text-stone-700 max-w-md">
                  <p className="line-clamp-2 leading-relaxed">{c.content}</p>
                </td>

                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-xs text-[11.5px] font-semibold uppercase tracking-wider ${
                      c.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : c.status === 'rejected'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.status}
                  </span>
                </td>

                <td className="py-3.5 px-4 text-stone-400 whitespace-nowrap">
                  {new Date(c.created_at).toLocaleDateString()}
                </td>

                <td className="py-3.5 px-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {c.status !== 'approved' && (
                      <button
                        onClick={() => handleUpdateStatus(c.id, 'approved')}
                        className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md"
                        title="Approve Comment"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {c.status !== 'rejected' && (
                      <button
                        onClick={() => handleUpdateStatus(c.id, 'rejected')}
                        className="p-1.5 text-amber-700 hover:bg-amber-50 rounded-md"
                        title="Reject Comment"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(c.id)}
                      className="p-1.5 text-stone-400 hover:text-rose-700 rounded-md hover:bg-rose-50"
                      title="Delete Comment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
