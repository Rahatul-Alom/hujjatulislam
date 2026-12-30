'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Save, Check, MessageCircle } from 'lucide-react';
import { LIVE_CHAT_SETTING_KEY, normalizeLiveChat, telegramLink, whatsappLink, type LiveChatSetting } from '../../lib/liveChat';

export const AdminSettings: React.FC = () => {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [raw, setRaw] = useState<Record<string, any>>({});

  const [general, setGeneral] = useState({
    site_name: 'হুজ্জাতুল ইসলাম (Hujjatul Islam)',
    tagline: 'আধুনিক বহুভাষিক ইসলামি প্রকাশনা প্ল্যাটফর্ম',
    contact_email: 'contact@albayan.org',
    contact_phone: '+880 1800 000000',
  });

  const [social, setSocial] = useState({
    facebook: 'https://facebook.com/albayan.platform',
    twitter: 'https://x.com/albayan_pub',
    youtube: 'https://youtube.com/@albayan_official',
  });

  const [features, setFeatures] = useState({
    comments_enabled: true,
    user_registration_enabled: true,
    maintenance_mode: false,
  });

  const [liveChat, setLiveChat] = useState<LiveChatSetting>(normalizeLiveChat(null));

  // Load the real saved values (the form used to show hard-coded text and never saved anything)
  useEffect(() => {
    api.getSiteSettings().then((all) => {
      setRaw(all);
      if (all.general) {
        setGeneral((g) => ({
          // the site was renamed from আল-বায়ান / Al-Bayan: don't keep showing the old saved name
          site_name: all.general.site_name && !/bayan|বায়ান|البيان/i.test(all.general.site_name) ? all.general.site_name : g.site_name,
          tagline: all.general.site_tagline ?? g.tagline,
          contact_email: all.general.contact_email ?? g.contact_email,
          contact_phone: all.general.contact_phone ?? g.contact_phone,
        }));
      }
      if (all.social) setSocial((s) => ({ ...s, ...all.social }));
      if (all.features) setFeatures((f) => ({ ...f, ...all.features }));
      setLiveChat(normalizeLiveChat(all[LIVE_CHAT_SETTING_KEY]));
    }).catch((e) => console.warn(e));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await api.saveSiteSettings({
        general: { ...(raw.general || {}), site_name: general.site_name, site_tagline: general.tagline, contact_email: general.contact_email, contact_phone: general.contact_phone },
        social: { ...(raw.social || {}), ...social },
        features: { ...(raw.features || {}), ...features },
        [LIVE_CHAT_SETTING_KEY]: normalizeLiveChat(liveChat),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err: any) {
      alert(err?.message || 'সেটিংস সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-bold text-stone-900">
            ওয়েবসাইট সেটিংস (Platform Settings)
          </h1>
          <p className="text-xs text-stone-500 font-sans">
            Configure site metadata, brand identities, social links, and security toggles.
          </p>
        </div>

        <button
          type="submit"
          className="flex items-center gap-1.5 px-5 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-md text-xs font-semibold shadow-xs transition-colors"
        >
          {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
          <span>{saved ? 'সংরক্ষিত হয়েছে!' : 'সেটিংস সংরক্ষণ করুন'}</span>
        </button>
      </div>

      {/* General Settings */}
      <div className="bg-white p-6 border border-stone-200 rounded-2xl shadow-sm space-y-4">
        <h3 className="font-editorial text-lg font-bold text-stone-900 border-b border-stone-100 pb-2">
          সাধারণ পরিচিতি (General Identity)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-stone-700 font-medium mb-1">ওয়েবসাইটের নাম</label>
            <input
              type="text"
              value={general.site_name}
              onChange={(e) => setGeneral({ ...general, site_name: e.target.value })}
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-stone-700 font-medium mb-1">ট্যাগলাইন (Tagline)</label>
            <input
              type="text"
              value={general.tagline}
              onChange={(e) => setGeneral({ ...general, tagline: e.target.value })}
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-stone-700 font-medium mb-1">যোগাযোগের ইমেইল</label>
            <input
              type="email"
              value={general.contact_email}
              onChange={(e) => setGeneral({ ...general, contact_email: e.target.value })}
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-stone-700 font-medium mb-1">যোগাযোগের ফোন নম্বর</label>
            <input
              type="text"
              value={general.contact_phone}
              onChange={(e) => setGeneral({ ...general, contact_phone: e.target.value })}
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="bg-white p-6 border border-stone-200 rounded-2xl shadow-sm space-y-4">
        <h3 className="font-editorial text-lg font-bold text-stone-900 border-b border-stone-100 pb-2">
          সামাজিক যোগাযোগ মাধ্যম (Social Channels)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-stone-700 font-medium mb-1">Facebook URL</label>
            <input
              type="url"
              value={social.facebook}
              onChange={(e) => setSocial({ ...social, facebook: e.target.value })}
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-stone-700 font-medium mb-1">X / Twitter URL</label>
            <input
              type="url"
              value={social.twitter}
              onChange={(e) => setSocial({ ...social, twitter: e.target.value })}
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-stone-700 font-medium mb-1">YouTube Channel</label>
            <input
              type="url"
              value={social.youtube}
              onChange={(e) => setSocial({ ...social, youtube: e.target.value })}
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>
        </div>
      </div>

      {/* Live chat */}
      <div className="bg-white p-6 border border-stone-200 rounded-2xl shadow-sm space-y-4">
        <h3 className="font-editorial text-lg font-bold text-stone-900 border-b border-stone-100 pb-2 flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-emerald-800" /> লাইভ চ্যাট (WhatsApp / Telegram / AI)
        </h3>
        <p className="text-sm text-stone-500">
          সাইটের কোণে থাকা চ্যাট বাটনে চাপ দিলে এখানে দেওয়া নম্বরগুলো দেখাবে। খালি রাখলে সেই অপশন দেখাবে না।
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-stone-700 font-medium mb-1">WhatsApp নম্বর (দেশের কোডসহ)</label>
            <input
              type="tel"
              value={liveChat.whatsapp}
              onChange={(e) => setLiveChat({ ...liveChat, whatsapp: e.target.value })}
              placeholder="+8801XXXXXXXXX"
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
            {liveChat.whatsapp && (
              <p className={`mt-1 text-[12.5px] ${whatsappLink(liveChat.whatsapp) ? 'text-emerald-700' : 'text-red-600'}`}>
                {whatsappLink(liveChat.whatsapp) || 'সঠিক নম্বর দিন (যেমন +8801712345678)'}
              </p>
            )}
          </div>
          <div>
            <label className="block text-stone-700 font-medium mb-1">Telegram ইউজারনেম বা নম্বর</label>
            <input
              type="text"
              value={liveChat.telegram}
              onChange={(e) => setLiveChat({ ...liveChat, telegram: e.target.value })}
              placeholder="@albayan অথবা +8801XXXXXXXXX"
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
            {liveChat.telegram && (
              <p className={`mt-1 text-[12.5px] ${telegramLink(liveChat.telegram) ? 'text-emerald-700' : 'text-red-600'}`}>
                {telegramLink(liveChat.telegram) || 'সঠিক ইউজারনেম বা নম্বর দিন'}
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="block text-stone-700 font-medium mb-1">WhatsApp-এ প্রথম বার্তা (ঐচ্ছিক)</label>
            <input
              type="text"
              value={liveChat.greeting}
              onChange={(e) => setLiveChat({ ...liveChat, greeting: e.target.value })}
              placeholder="আসসালামু আলাইকুম, হুজ্জাতুল ইসলাম ওয়েবসাইট থেকে যোগাযোগ করছি।"
              className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
            />
          </div>
        </div>
        <div className="space-y-3 text-sm pt-1">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={liveChat.enabled}
              onChange={(e) => setLiveChat({ ...liveChat, enabled: e.target.checked })}
              className="rounded-xs text-emerald-900 focus:ring-emerald-800"
            />
            <span className="font-medium text-stone-800">চ্যাট বাটন দেখান</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={liveChat.ai_enabled}
              onChange={(e) => setLiveChat({ ...liveChat, ai_enabled: e.target.checked })}
              className="rounded-xs text-emerald-900 focus:ring-emerald-800"
            />
            <span className="font-medium text-stone-800">
              AI সহকারী চালু রাখুন <span className="text-stone-500 font-normal">(সার্ভারে ANTHROPIC_API_KEY সেট থাকতে হবে)</span>
            </span>
          </label>
        </div>
      </div>

      {/* Feature Toggles */}
      <div className="bg-white p-6 border border-stone-200 rounded-2xl shadow-sm space-y-4">
        <h3 className="font-editorial text-lg font-bold text-stone-900 border-b border-stone-100 pb-2">
          সিস্টেম ও ফিচার নিয়ন্ত্রণ (Feature Toggles)
        </h3>

        <div className="space-y-3 text-xs">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={features.comments_enabled}
              onChange={(e) => setFeatures({ ...features, comments_enabled: e.target.checked })}
              className="rounded-xs text-emerald-900 focus:ring-emerald-800"
            />
            <span className="font-medium text-stone-800">
              পাঠক মন্তব্য সক্রিয় রাখুন (Enable Reader Comments)
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={features.user_registration_enabled}
              onChange={(e) => setFeatures({ ...features, user_registration_enabled: e.target.checked })}
              className="rounded-xs text-emerald-900 focus:ring-emerald-800"
            />
            <span className="font-medium text-stone-800">
              নতুন ব্যবহারকারী নিবন্ধন চালু রাখুন (Enable User Registration)
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={features.maintenance_mode}
              onChange={(e) => setFeatures({ ...features, maintenance_mode: e.target.checked })}
              className="rounded-xs text-emerald-900 focus:ring-emerald-800"
            />
            <span className="font-medium text-stone-800">
              রক্ষণাবেক্ষণ মোড (Maintenance Mode)
            </span>
          </label>
        </div>
      </div>
    </form>
  );
};
