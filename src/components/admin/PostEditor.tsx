'use client';

import React, { useState, useEffect, useRef } from 'react';
import { TranslationAssistant } from './TranslationAssistant';
import { api } from '../../lib/api';
import { Post, Category, PostStatus } from '../../types/database';
import {
  Save,
  ArrowLeft,
  Globe,
  Bold,
  Italic,
  Heading2,
  Heading3,
  Quote,
  List,
  Sparkles,
  Image as ImageIcon,
  Check,
} from 'lucide-react';

interface PostEditorProps {
  postToEdit?: Post | null;
  onBack: () => void;
  onSaveSuccess: () => void;
}

export const PostEditor: React.FC<PostEditorProps> = ({
  postToEdit,
  onBack,
  onSaveSuccess,
}) => {
  const [activeLang, setActiveLang] = useState<'bn' | 'ar' | 'en'>('bn');
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(false);
  const [touchedMinutes, setTouchedMinutes] = useState<Record<string, boolean>>({});

  // Common metadata
  const [slug, setSlug] = useState(postToEdit?.slug || '');
  const [categoryId, setCategoryId] = useState(postToEdit?.category_id || '');
  const [featuredImage, setFeaturedImage] = useState(
    postToEdit?.featured_image ||
      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80'
  );
  const [status, setStatus] = useState<PostStatus>(postToEdit?.status || 'published');
  const [isFeatured, setIsFeatured] = useState<boolean>(postToEdit?.is_featured || false);
  const [ogImage, setOgImage] = useState<string>(postToEdit?.og_image || '');
  const [noindex, setNoindex] = useState<boolean>(postToEdit?.noindex || false);

  // Trilingual Translations
  const [translations, setTranslations] = useState<Record<'bn' | 'ar' | 'en', any>>({
    bn: {
      title: postToEdit?.translations?.['bn']?.title || '',
      excerpt: postToEdit?.translations?.['bn']?.excerpt || '',
      content: postToEdit?.translations?.['bn']?.content || '',
      meta_title: postToEdit?.translations?.['bn']?.meta_title || '',
      meta_description: postToEdit?.translations?.['bn']?.meta_description || '',
      meta_keywords: postToEdit?.translations?.['bn']?.meta_keywords || '',
      reading_time_min: postToEdit?.translations?.['bn']?.reading_time_min || 4,
    },
    ar: {
      title: postToEdit?.translations?.['ar']?.title || '',
      excerpt: postToEdit?.translations?.['ar']?.excerpt || '',
      content: postToEdit?.translations?.['ar']?.content || '',
      meta_title: postToEdit?.translations?.['ar']?.meta_title || '',
      meta_description: postToEdit?.translations?.['ar']?.meta_description || '',
      meta_keywords: postToEdit?.translations?.['ar']?.meta_keywords || '',
      reading_time_min: postToEdit?.translations?.['ar']?.reading_time_min || 5,
    },
    en: {
      title: postToEdit?.translations?.['en']?.title || '',
      excerpt: postToEdit?.translations?.['en']?.excerpt || '',
      content: postToEdit?.translations?.['en']?.content || '',
      meta_title: postToEdit?.translations?.['en']?.meta_title || '',
      meta_description: postToEdit?.translations?.['en']?.meta_description || '',
      meta_keywords: postToEdit?.translations?.['en']?.meta_keywords || '',
      reading_time_min: postToEdit?.translations?.['en']?.reading_time_min || 4,
    },
  });

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const [formError, setFormError] = useState('');

  // load categories once (the old effect re-fetched them every time the category changed)
  useEffect(() => {
    api.getCategories('en').then((cats) => {
      setCategories(cats);
      setCategoryId((cur) => cur || (cats.length > 0 ? cats[0].id : ''));
    });
  }, []);

  const handleTransChange = (field: string, value: any) => {
    setTranslations((prev) => ({
      ...prev,
      [activeLang]: {
        ...prev[activeLang],
        [field]: value,
      },
    }));
  };

  /** Replace the textarea selection with `text` and put the cursor/selection at [selStart, selEnd) of the inserted text. */
  const replaceSelection = (build: (selected: string) => { text: string; selStart: number; selEnd: number }) => {
    const el = contentRef.current;
    const current: string = translations[activeLang].content || '';
    const start = el ? el.selectionStart : current.length;
    const end = el ? el.selectionEnd : current.length;
    const { text, selStart, selEnd } = build(current.slice(start, end));
    handleTransChange('content', current.slice(0, start) + text + current.slice(end));
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(start + selStart, start + selEnd);
    });
  };

  /** **bold** / *italic*: wrap the selection (or a placeholder) */
  const wrapSelection = (marker: string) =>
    replaceSelection((sel) => {
      const body = sel || (activeLang === 'bn' ? 'লেখা' : activeLang === 'ar' ? 'نص' : 'text');
      return { text: `${marker}${body}${marker}`, selStart: marker.length, selEnd: marker.length + body.length };
    });

  /** "### ", "> ", "- ": prefix every selected line (or start a new line) */
  const prefixLines = (prefix: string) => {
    const el = contentRef.current;
    const current: string = translations[activeLang].content || '';
    const pos = el ? el.selectionStart : current.length;
    const atLineStart = pos === 0 || current[pos - 1] === '\n';
    replaceSelection((sel) => {
      if (sel) {
        const text = sel.split('\n').map((l) => (l.trim() ? prefix + l.replace(/^(#{1,6}\s+|>\s?|[-*]\s+)/, '') : l)).join('\n');
        return { text, selStart: 0, selEnd: text.length };
      }
      const lead = atLineStart ? '' : '\n';
      return { text: lead + prefix, selStart: lead.length + prefix.length, selEnd: lead.length + prefix.length };
    });
  };

  const insertAyahCallout = () => {
    const meaning =
      activeLang === 'bn'
        ? 'পরম করুণাময় ও অসীম দয়ালু আল্লাহর নামে।'
        : activeLang === 'ar'
          ? ''
          : 'In the name of Allah, the Most Gracious, the Most Merciful.';
    const snippet = `\n\n> **بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ**${meaning ? `\n> *"${meaning}"*` : ''}\n\n`;
    replaceSelection(() => ({ text: snippet, selStart: snippet.length, selEnd: snippet.length }));
  };

  /** ~200 words per minute (Arabic/Bengali read a bit slower than English) */
  const estimateMinutes = (text: string, lang: string) => {
    const words = (text || '').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / (lang === 'en' ? 220 : 180)));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const filled = (['bn', 'ar', 'en'] as const).filter(
      (l) => String(translations[l].title || '').trim() && String(translations[l].content || '').trim()
    );
    if (filled.length === 0) {
      setFormError('অন্তত একটি ভাষায় শিরোনাম ও মূল লেখা দিন। (Add a title and content in at least one language — বাংলা, العربية or English.)');
      return;
    }
    const half = (['bn', 'ar', 'en'] as const).find(
      (l) => !filled.includes(l) && (String(translations[l].title || '').trim() || String(translations[l].content || '').trim())
    );
    if (half) {
      setActiveLang(half);
      setFormError(`${half.toUpperCase()}: শিরোনাম ও মূল লেখা দুটোই দিন, অথবা দুটোই খালি রাখুন। (Fill both title and content, or leave both empty.)`);
      return;
    }
    setSaving(true);

    const payload = {
      id: postToEdit?.id || `new_${Date.now()}`,
      slug: slug.trim(), // may be empty: the server then generates it automatically
      category_id: categoryId,
      featured_image: featuredImage,
      og_image: ogImage.trim(),
      noindex,
      status,
      is_featured: isFeatured,
      // reading time is calculated from the text unless the editor changed it by hand
      translations: Object.fromEntries(
        (['bn', 'ar', 'en'] as const).map((l) => [
          l,
          {
            ...translations[l],
            reading_time_min: touchedMinutes[l]
              ? translations[l].reading_time_min
              : estimateMinutes(translations[l].content, l),
          },
        ])
      ),
    };

    try {
      await api.savePost(payload);
      setSaveMessage(true);
      setTimeout(() => {
        setSaveMessage(false);
        onSaveSuccess();
      }, 1200);
    } catch (err) {
      console.error(err);
      setFormError(err instanceof Error && err.message ? err.message : 'সংরক্ষণে ত্রুটি হয়েছে।');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  const currentTrans = translations[activeLang];
  const isRTL = activeLang === 'ar';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Bar with Title and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-1.5 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-editorial text-2xl font-bold text-stone-900">
              {postToEdit ? 'প্রবন্ধ সম্পাদনা (Edit Post)' : 'নতুন প্রবন্ধ রচনা (Create Post)'}
            </h1>
            <span className="text-xs text-stone-500">
              Multilingual Islamic Editorial Engine
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {saveMessage && (
            <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> সংরক্ষিত হয়েছে!
            </span>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-md text-xs font-semibold shadow-xs transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'সংরক্ষণ হচ্ছে...' : 'প্রবন্ধ সংরক্ষণ করুন'}</span>
          </button>
        </div>
      </div>

      {formError && (
        <p role="alert" className="anim-fade-up p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-md text-xs">
          {formError}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* MAIN COLUMN: Multilingual Content Editor */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Language Selection Tabs */}
          <div className="bg-stone-100 p-1 rounded-md flex items-center gap-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveLang('bn')}
              className={`flex-1 py-2 px-3 rounded-xs font-semibold transition-all ${
                activeLang === 'bn'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              বাংলা (Bengali)
            </button>

            <button
              type="button"
              onClick={() => setActiveLang('ar')}
              className={`flex-1 py-2 px-3 rounded-xs font-semibold font-arabic text-sm transition-all ${
                activeLang === 'ar'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              العربية (Arabic · RTL)
            </button>

            <button
              type="button"
              onClick={() => setActiveLang('en')}
              className={`flex-1 py-2 px-3 rounded-xs font-semibold transition-all ${
                activeLang === 'en'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              English
            </button>
          </div>

          {/* Translate (Google + AI review) and AI proof-reading */}
          <TranslationAssistant translations={translations} activeLang={activeLang} onChange={setTranslations} />

          {/* Title Input */}
          <div className="bg-white p-5 border border-stone-200 rounded-sm space-y-2">
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
              {activeLang === 'bn' ? 'প্রবন্ধের শিরোনাম (Title)' : activeLang === 'ar' ? 'عنوان المقال' : 'Article Title'}
            </label>
            <input
              type="text"
              value={currentTrans.title}
              onChange={(e) => handleTransChange('title', e.target.value)}
              placeholder={activeLang === 'bn' ? 'যেমন: মহান আল্লাহ পাক ইরশাদ মুবারক করেন...' : activeLang === 'ar' ? 'مثال: تدبر سورة الشرح...' : 'e.g. Surah Ash-Sharh Exegesis...'}
              dir={isRTL ? 'rtl' : 'ltr'}
              className={`w-full px-3.5 py-2.5 text-base border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 font-editorial font-bold text-stone-900 ${
                isRTL ? 'font-arabic text-lg' : ''
              }`}
            />
          </div>

          {/* Excerpt Input */}
          <div className="bg-white p-5 border border-stone-200 rounded-sm space-y-2">
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
              {activeLang === 'bn' ? 'সংক্ষিপ্ত সারসংক্ষেপ (Excerpt)' : activeLang === 'ar' ? 'المقدمة والملخص' : 'Article Summary / Excerpt'}
            </label>
            <textarea
              rows={2}
              value={currentTrans.excerpt}
              onChange={(e) => handleTransChange('excerpt', e.target.value)}
              placeholder="A brief 1-2 sentence overview shown in feeds..."
              dir={isRTL ? 'rtl' : 'ltr'}
              className={`w-full px-3.5 py-2 text-xs sm:text-sm border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 text-stone-700 resize-none ${
                isRTL ? 'font-arabic text-base' : ''
              }`}
            />
          </div>

          {/* Rich Content Editor */}
          <div className="bg-white border border-stone-200 rounded-sm overflow-hidden shadow-2xs space-y-0">
            {/* Toolbar */}
            <div className="bg-stone-50 border-b border-stone-200 p-2 flex flex-wrap items-center gap-1 text-stone-600">
              <button
                type="button"
                onClick={() => wrapSelection('**')}
                className="p-1.5 hover:bg-stone-200 rounded-xs"
                title="Bold"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => wrapSelection('*')}
                className="p-1.5 hover:bg-stone-200 rounded-xs"
                title="Italic"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => prefixLines('## ')}
                className="p-1.5 hover:bg-stone-200 rounded-xs"
                title="Heading 2"
              >
                <Heading2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => prefixLines('### ')}
                className="p-1.5 hover:bg-stone-200 rounded-xs"
                title="Heading 3"
              >
                <Heading3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => prefixLines('> ')}
                className="p-1.5 hover:bg-stone-200 rounded-xs"
                title="Blockquote"
              >
                <Quote className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => prefixLines('- ')}
                className="p-1.5 hover:bg-stone-200 rounded-xs"
                title="List"
              >
                <List className="w-3.5 h-3.5" />
              </button>

              <div className="h-4 w-px bg-stone-300 mx-1" />

              {/* Special Ayah Callout Insert */}
              <button
                type="button"
                onClick={insertAyahCallout}
                className="flex items-center gap-1 px-2 py-1 bg-emerald-100 text-emerald-900 rounded-xs text-[12.5px] font-semibold hover:bg-emerald-200"
                title="Insert Ayah Block"
              >
                <Sparkles className="w-3 h-3 text-amber-700" />
                <span>আয়াত ও অনুবাদ ব্লক (Ayah Callout)</span>
              </button>
            </div>

            {/* Markdown Text Area */}
            <div className="p-4">
              <textarea
                ref={contentRef}
                rows={16}
                value={currentTrans.content}
                onChange={(e) => handleTransChange('content', e.target.value)}
                placeholder="Write in Markdown: ## heading, ### sub-heading, > quote / ayah, - list, **bold**, *italic*"
                dir={isRTL ? 'rtl' : 'ltr'}
                className={`w-full p-2 text-sm text-stone-900 border-none focus:outline-none resize-y leading-relaxed font-sans ${
                  isRTL ? 'font-arabic text-lg leading-[2.1]' : ''
                }`}
              />
            </div>
          </div>

          {/* SEO Metadata Box */}
          <div className="bg-white p-5 border border-stone-200 rounded-sm space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
              SEO ও সার্চ ইঞ্জিন মেটাডাটা ({activeLang.toUpperCase()})
            </h3>

            {/* Google result preview */}
            {(() => {
              const previewTitle = (currentTrans.meta_title || currentTrans.title || 'Post title').trim();
              const previewDesc = (currentTrans.meta_description || currentTrans.excerpt || '').trim();
              const urlPath = `/${activeLang}/post/${postToEdit?.public_id ?? '123456789012'}${slug.trim() ? '/' + slug.trim() : ''}`;
              return (
                <div className="p-3 bg-stone-50 border border-stone-200 rounded-md space-y-0.5" dir="ltr" aria-label="Search result preview">
                  <p className="text-[12.5px] text-stone-500 truncate">your-site.com › {urlPath.replace(/\//g, ' › ').trim()}</p>
                  <p className="text-[17px] leading-snug text-[#1a0dab] truncate">{previewTitle.slice(0, 60)}{previewTitle.length > 60 ? '…' : ''}</p>
                  <p className="text-xs text-stone-600 line-clamp-2">{previewDesc.slice(0, 160)}{previewDesc.length > 160 ? '…' : ''}</p>
                </div>
              );
            })()}

            <div className="space-y-3 text-xs">
              <div>
                <label className="flex justify-between text-stone-600 mb-1">
                  <span>SEO Title Tag <span className="text-stone-400">(খালি = পোস্টের শিরোনাম)</span></span>
                  <span className={(currentTrans.meta_title || '').length > 60 ? 'text-amber-700 font-semibold' : 'text-stone-400'}>
                    {(currentTrans.meta_title || '').length}/60
                  </span>
                </label>
                <input
                  type="text"
                  maxLength={250}
                  value={currentTrans.meta_title}
                  onChange={(e) => handleTransChange('meta_title', e.target.value)}
                  placeholder="Optimal length 50-60 characters..."
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="flex justify-between text-stone-600 mb-1">
                  <span>SEO Meta Description <span className="text-stone-400">(খালি = সারসংক্ষেপ)</span></span>
                  <span className={(currentTrans.meta_description || '').length > 160 ? 'text-amber-700 font-semibold' : 'text-stone-400'}>
                    {(currentTrans.meta_description || '').length}/160
                  </span>
                </label>
                <textarea
                  rows={2}
                  value={currentTrans.meta_description}
                  onChange={(e) => handleTransChange('meta_description', e.target.value)}
                  placeholder="Optimal length 120-160 characters..."
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 resize-none"
                />
              </div>

              <div>
                <label className="block text-stone-600 mb-1">
                  Keywords <span className="text-stone-400">(কমা দিয়ে আলাদা করুন; ঐচ্ছিক)</span>
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={currentTrans.meta_keywords}
                  onChange={(e) => handleTransChange('meta_keywords', e.target.value)}
                  placeholder="sabr, patience, tafsir"
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div className="pt-2 border-t border-stone-100 space-y-3">
                <div>
                  <label className="block text-stone-600 mb-1">
                    Social share image URL <span className="text-stone-400">(ঐচ্ছিক; খালি = ফিচার্ড ইমেজ। প্রস্তাবিত 1200×630)</span>
                  </label>
                  <input
                    type="url"
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
                  />
                </div>
                <label className="flex items-start gap-2 text-stone-700">
                  <input type="checkbox" checked={noindex} onChange={(e) => setNoindex(e.target.checked)} className="mt-0.5" />
                  <span>
                    <strong>সার্চ ইঞ্জিন থেকে লুকান (noindex)</strong>
                    <span className="block text-[12.5px] text-stone-500">পোস্টটি পাবলিক থাকবে কিন্তু Google-এ আসবে না এবং sitemap-এ থাকবে না।</span>
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* SIDEBAR COLUMN: Publishing Configuration */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-5 border border-stone-200 rounded-sm space-y-4 shadow-2xs">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
              প্রকাশনা সেটিংস (Settings)
            </h3>

            {/* Publication Status */}
            <div>
              <label className="block text-xs text-stone-600 mb-1 font-medium">স্ট্যাটাস</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
              >
                <option value="published">Published (সরাসরি প্রকাশ)</option>
                <option value="draft">Draft (খসড়া)</option>
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs text-stone-600 mb-1 font-medium">বিভাগ (Category)</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.translations?.['bn']?.name || c.translations?.['en']?.name || c.slug}
                  </option>
                ))}
              </select>
            </div>

            {/* Slug */}
            <div>
              <label className="block text-xs text-stone-600 mb-1 font-medium">
                ইউআরএল স্লাগ (Slug) <span className="text-stone-400 font-normal">— ঐচ্ছিক / optional</span>
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                maxLength={120}
                placeholder={postToEdit ? 'unchanged if left empty' : 'leave empty = automatic'}
                className="w-full px-3 py-2 text-xs border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800 font-mono"
              />
              <p className="mt-1 text-[12.5px] text-stone-400 leading-snug">
                পোস্টের লিংক হবে <span className="font-mono">/post/&lt;নম্বর&gt;</span> — নম্বর স্বয়ংক্রিয়ভাবে তৈরি হয়। শুধু ইংরেজি অক্ষরের স্লাগ থাকলে লিংকের শেষে যোগ হয় (<span className="font-mono">/post/&lt;নম্বর&gt;/your-slug</span>)।
                (Link = /post/&lt;auto number&gt;; an English slug is only an optional readable suffix.)
                {postToEdit ? ' ফাঁকা রাখলে বর্তমান স্লাগ অপরিবর্তিত থাকবে।' : ''}
              </p>
            </div>

            {/* Featured Post Checkbox */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="isFeatured"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="rounded-xs text-emerald-900 focus:ring-emerald-800"
              />
              <label htmlFor="isFeatured" className="text-xs text-stone-700 font-medium">
                হোমপেজে ফিচার করুন (Feature on Home)
              </label>
            </div>

            {/* Reading Time */}
            <div>
              <label className="block text-xs text-stone-600 mb-1 font-medium">
                আনুমানিক পঠনকাল (মিনিট)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={touchedMinutes[activeLang] ? currentTrans.reading_time_min : estimateMinutes(currentTrans.content, activeLang)}
                onChange={(e) => {
                  setTouchedMinutes((m) => ({ ...m, [activeLang]: true }));
                  handleTransChange('reading_time_min', parseInt(e.target.value) || 1);
                }}
                className="w-full px-3 py-2 text-xs border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
              />
            </div>
          </div>

          {/* Featured Image Box */}
          <div className="bg-white p-5 border border-stone-200 rounded-sm space-y-3 shadow-2xs">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
              মূল ছবি (Featured Image)
            </h3>
            <input
              type="url"
              required
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 text-xs border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
            {featuredImage && (
              <div className="aspect-16/10 overflow-hidden rounded-xs border border-stone-200 bg-stone-100">
                <img
                  src={featuredImage}
                  alt="Featured Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};
