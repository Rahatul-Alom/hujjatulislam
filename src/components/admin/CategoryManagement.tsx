'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Category } from '../../types/database';
import { PlusCircle, Edit, Trash2, X, ImageIcon } from 'lucide-react';
import { CoverImage } from '../blog/CoverImage';

export const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  // Form State
  const [slug, setSlug] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [descBn, setDescBn] = useState('');

  const loadCategories = () => {
    api.getCategories('en').then(setCategories);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCat(null);
    setSlug('');
    setImageUrl('');
    setNameBn('');
    setNameAr('');
    setNameEn('');
    setDescBn('');
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCat(cat);
    setSlug(cat.slug);
    setImageUrl(cat.image_url || '');
    setNameBn(cat.translations?.['bn']?.name || '');
    setNameAr(cat.translations?.['ar']?.name || '');
    setNameEn(cat.translations?.['en']?.name || '');
    setDescBn(cat.translations?.['bn']?.description || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      id: editingCat?.id,
      slug,
      image_url: imageUrl,
      translations: {
        bn: { name: nameBn, description: descBn },
        ar: { name: nameAr, description: '' },
        en: { name: nameEn, description: '' },
      },
    };

    try {
      await api.saveCategory(payload);
      setModalOpen(false);
      loadCategories();
    } catch (err: any) {
      alert(err?.message || 'সংরক্ষণ করা যায়নি।');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('আপনি কি নিশ্চিত যে এই বিভাগটি মুছে ফেলতে চান?')) {
      try {
        await api.deleteCategory(id);
        loadCategories();
      } catch (err: any) {
        alert(err?.message || 'মুছে ফেলা যায়নি।');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-bold text-stone-900">
            বিষয় ও বিভাগ ব্যবস্থাপনা (Categories)
          </h1>
          <p className="text-xs text-stone-500 font-sans">
            Manage multilingual Islamic disciplines and taxonomy branches.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-md text-xs font-semibold shadow-xs transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>নতুন বিভাগ যোগ করুন</span>
        </button>
      </div>

      {/* Categories Table */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-x-auto shadow-sm">
        <table className="w-full min-w-[720px] text-start text-sm">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase tracking-wider font-semibold">
            <tr>
              <th className="py-3 px-4">ছবি</th>
              <th className="py-3 px-4">স্লাগ (Slug)</th>
              <th className="py-3 px-4">বাংলা নাম</th>
              <th className="py-3 px-4 font-arabic text-sm">الاسم بالعربية</th>
              <th className="py-3 px-4">English Name</th>
              <th className="py-3 px-4 text-right">কার্যক্রম</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-stone-50/60 transition-colors">
                <td className="py-2.5 px-4">
                  <button
                    type="button"
                    onClick={() => openEditModal(c)}
                    title="ছবি পরিবর্তন করুন"
                    className="block w-20 h-12 rounded-lg overflow-hidden bg-emerald-900 ring-1 ring-stone-200 hover:ring-emerald-700"
                  >
                    <CoverImage src={c.image_url} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                </td>
                <td className="py-3.5 px-4 font-mono font-medium text-stone-800">
                  {c.slug}
                </td>
                <td className="py-3.5 px-4 font-semibold text-stone-900">
                  {c.translations?.['bn']?.name || '—'}
                </td>
                <td className="py-3.5 px-4 font-arabic text-sm text-stone-900">
                  {c.translations?.['ar']?.name || '—'}
                </td>
                <td className="py-3.5 px-4 text-stone-700">
                  {c.translations?.['en']?.name || '—'}
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEditModal(c)}
                      className="p-1.5 text-stone-500 hover:text-emerald-900 rounded-md hover:bg-stone-100"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="p-1.5 text-stone-400 hover:text-rose-700 rounded-md hover:bg-rose-50"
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

      {/* Category Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/40 backdrop-blur-xs">
          <div className="bg-white border border-stone-200 rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-editorial text-lg font-bold text-stone-900">
                {editingCat ? 'বিভাগ সম্পাদনা' : 'নতুন বিভাগ যোগ করুন'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-sm">
              <div>
                <label className="block text-stone-600 font-medium mb-1">স্লাগ (Slug, e.g. quran-reflection)</label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-stone-600 font-medium mb-1">ছবির লিংক (Image URL)</label>
                <div className="flex gap-3 items-start">
                  <div className="w-28 h-20 shrink-0 rounded-lg overflow-hidden bg-emerald-900 ring-1 ring-stone-200">
                    <CoverImage key={imageUrl} src={imageUrl.trim() || null} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="relative">
                      <ImageIcon className="w-4 h-4 text-stone-400 absolute start-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        inputMode="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://…/image.jpg"
                        className="w-full ps-8 pe-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 font-mono text-[12.5px]"
                      />
                    </div>
                    <p className="text-[12.5px] text-stone-500">
                      যেকোনো https ছবির লিংক দিন (মিডিয়া লাইব্রেরি থেকে লিংক কপি করেও দেওয়া যায়)। খালি রাখলে নকশা করা ছবি দেখাবে।
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-medium mb-1">বাংলা নাম</label>
                  <input
                    type="text"
                    required
                    value={nameBn}
                    onChange={(e) => setNameBn(e.target.value)}
                    placeholder="পবিত্র কুরআন শরীফ উনার অনুবাদ"
                    className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
                  />
                </div>

                <div>
                  <label className="block text-stone-600 font-medium mb-1">الاسم بالعربية</label>
                  <input
                    type="text"
                    required
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder="تدبر القرآن"
                    dir="rtl"
                    className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 font-arabic text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-medium mb-1">English Name</label>
                <input
                  type="text"
                  required
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="Quranic Reflections"
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-stone-600 font-medium mb-1">বিবরণ (বাংলা)</label>
                <textarea
                  rows={2}
                  value={descBn}
                  onChange={(e) => setDescBn(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 resize-none"
                />
              </div>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-stone-200 rounded-md hover:bg-stone-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-900 text-white font-semibold rounded-md hover:bg-emerald-800 shadow-xs"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
