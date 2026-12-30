'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Image as ImageIcon, Upload, Copy, Check, Trash2 } from 'lucide-react';

export const MediaManagement: React.FC = () => {
  const [mediaList, setMediaList] = useState<any[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newUrl, setNewUrl] = useState('');
  const [newFilename, setNewFilename] = useState('');

  useEffect(() => {
    api.getMedia().then(setMediaList).catch((e) => alert(e?.message || 'Could not load media'));
  }, []);

  const handleCopyUrl = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl) return;
    try {
      const newItem = await api.addMediaItem({ filename: newFilename, file_url: newUrl });
      setMediaList((prev) => [newItem, ...prev]);
      setNewUrl('');
      setNewFilename('');
    } catch (err: any) {
      alert(err?.message || 'Could not add the item');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteMediaItem(id);
      setMediaList((prev) => prev.filter((m) => m.id !== id));
    } catch (err: any) {
      alert(err?.message || 'Could not delete the item');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-stone-200 pb-4">
        <h1 className="font-editorial text-2xl font-bold text-stone-900">
          মিডিয়া লাইব্রেরি (Media Management)
        </h1>
        <p className="text-xs text-stone-500 font-sans">
          Supabase Storage Assets (Post covers, calligraphy diagrams, and banners).
        </p>
      </div>

      {/* Quick Upload Form */}
      <div className="bg-white p-5 border border-stone-200 rounded-sm shadow-2xs space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
          নতুন ছবি যুক্ত করুন (Add Media Asset)
        </h3>
        <form onSubmit={handleAddMedia} className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
          <div className="sm:col-span-5">
            <input
              type="url"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="Image URL (https://...)"
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>
          <div className="sm:col-span-4">
            <input
              type="text"
              value={newFilename}
              onChange={(e) => setNewFilename(e.target.value)}
              placeholder="Filename (optional, e.g. seerah_cover.jpg)"
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full py-2 bg-emerald-900 hover:bg-emerald-800 text-white font-semibold rounded-md shadow-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>আপলোড / সংরক্ষণ</span>
            </button>
          </div>
        </form>
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {mediaList.map((item) => (
          <div
            key={item.id}
            className="group bg-white border border-stone-200 rounded-sm overflow-hidden shadow-2xs hover:border-stone-300 transition-all flex flex-col justify-between"
          >
            <div className="aspect-16/10 overflow-hidden bg-stone-100">
              <img
                src={item.file_url}
                alt={item.filename}
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              />
            </div>

            <div className="p-3 space-y-2 text-xs">
              <p className="font-semibold text-stone-800 truncate" title={item.filename}>
                {item.filename}
              </p>

              <div className="flex items-center justify-between pt-1 border-t border-stone-100">
                <button
                  onClick={() => handleCopyUrl(item.id, item.file_url)}
                  className="flex items-center gap-1 text-[12.5px] font-medium text-emerald-900 hover:text-emerald-700"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1 text-stone-400 hover:text-rose-700"
                  title="Delete image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
