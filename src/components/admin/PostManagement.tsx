'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Post, Category } from '../../types/database';
import {
  PlusCircle,
  Search,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Star,
  Eye,
  Heart,
} from 'lucide-react';

interface PostManagementProps {
  onNewPost: () => void;
  onEditPost: (post: Post) => void;
}

export const PostManagement: React.FC<PostManagementProps> = ({
  onNewPost,
  onEditPost,
}) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [allPosts, allCats] = await Promise.all([
      api.getAllAdminPosts(),
      api.getCategories('en'),
    ]);
    setPosts(allPosts);
    setCategories(allCats);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (postId: string) => {
    if (window.confirm('আপনি কি নিশ্চিত যে এই প্রবন্ধটি মুছে ফেলতে চান?')) {
      try {
        await api.deletePost(postId);
        setPosts(posts.filter((p) => p.id !== postId));
      } catch (err: any) {
        alert(err?.message || 'মুছে ফেলা যায়নি।');
      }
    }
  };

  const handleToggleStatus = async (postId: string) => {
    try {
      const newStatus = await api.togglePostStatus(postId);
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, status: newStatus as any } : p)));
    } catch (err: any) {
      alert(err?.message || 'স্ট্যাটাস পরিবর্তন করা যায়নি।');
    }
  };

  const handleToggleFeatured = async (postId: string) => {
    try {
      const newFeatured = await api.togglePostFeatured(postId);
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, is_featured: newFeatured } : p)));
    } catch (err: any) {
      alert(err?.message || 'পরিবর্তন করা যায়নি।');
    }
  };

  const filteredPosts = posts.filter((post) => {
    const titleBn = post.translations?.['bn']?.title || '';
    const titleEn = post.translations?.['en']?.title || '';
    const titleAr = post.translations?.['ar']?.title || '';
    const matchesQuery =
      !searchQuery ||
      titleBn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      titleAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.slug.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      !filterCategory || post.category_id === filterCategory;

    const matchesStatus = !filterStatus || post.status === filterStatus;

    return matchesQuery && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header with Title and Create Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-bold text-stone-900">
            প্রবন্ধ ব্যবস্থাপনা (Post Management)
          </h1>
          <p className="text-xs text-stone-500 font-sans">
            Manage all publications, draft states, multilingual translations, and featured articles.
          </p>
        </div>

        <button
          onClick={onNewPost}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-md text-xs font-semibold shadow-xs transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>নতুন প্রবন্ধ যুক্ত করুন</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or slug..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 text-stone-700"
        >
          <option value="">সকল বিভাগ (All Categories)</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.translations?.['bn']?.name || c.translations?.['en']?.name || c.slug}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 text-stone-700"
        >
          <option value="">সকল স্ট্যাটাস (All Status)</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Posts Data Grid */}
      <div className="bg-white border border-stone-200 rounded-sm overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">প্রবন্ধের শিরোনাম (Title)</th>
                <th className="py-3 px-4">বিভাগ (Category)</th>
                <th className="py-3 px-4">ভাষা (Languages)</th>
                <th className="py-3 px-4">স্ট্যাটাস</th>
                <th className="py-3 px-4 text-center">ভিউ ও লাইক</th>
                <th className="py-3 px-4 text-right">কার্যক্রম (Actions)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">
                    লোড হচ্ছে...
                  </td>
                </tr>
              ) : filteredPosts.length > 0 ? (
                filteredPosts.map((post) => {
                  const hasBn = Boolean(post.translations?.['bn']?.title);
                  const hasAr = Boolean(post.translations?.['ar']?.title);
                  const hasEn = Boolean(post.translations?.['en']?.title);
                  const displayTitle =
                    post.translations?.['bn']?.title ||
                    post.translations?.['en']?.title ||
                    post.slug;

                  return (
                    <tr key={post.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-stone-900 line-clamp-1 max-w-sm">
                          {displayTitle}
                        </div>
                        <span className="text-[11.5px] text-stone-400 font-mono">
                          /{post.slug}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-stone-600">
                        {post.category?.name || 'General'}
                      </td>

                      {/* Language badges */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 text-[11.5px] font-semibold">
                          <span className={`px-1.5 py-0.5 rounded-2xs ${hasBn ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-400'}`}>
                            BN
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-2xs ${hasAr ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-400'}`}>
                            AR
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-2xs ${hasEn ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-400'}`}>
                            EN
                          </span>
                        </div>
                      </td>

                      {/* Status & Featured */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleStatus(post.id)}
                            className={`px-2 py-0.5 text-[11.5px] font-semibold uppercase tracking-wider rounded-xs border transition-colors ${
                              post.status === 'published'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-amber-50'
                                : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-emerald-50'
                            }`}
                          >
                            {post.status}
                          </button>

                          <button
                            onClick={() => handleToggleFeatured(post.id)}
                            title={post.is_featured ? 'Unfeature' : 'Feature on homepage'}
                            className={`p-1 rounded-xs transition-colors ${
                              post.is_featured ? 'text-amber-500' : 'text-stone-300 hover:text-amber-500'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${post.is_featured ? 'fill-amber-500' : ''}`} />
                          </button>
                        </div>
                      </td>

                      {/* Stats */}
                      <td className="py-3.5 px-4 text-center tabular-nums text-stone-500">
                        <div className="flex items-center justify-center gap-3">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3 text-stone-400" />
                            <span>{post.view_count}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3 text-stone-400" />
                            <span>{post.like_count}</span>
                          </span>
                        </div>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onEditPost(post)}
                            className="p-1.5 text-stone-600 hover:text-emerald-900 hover:bg-stone-100 rounded-md transition-colors"
                            title="Edit Post"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(post.id)}
                            className="p-1.5 text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                            title="Delete Post"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">
                    কোনো প্রবন্ধ পাওয়া যায়নি।
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
