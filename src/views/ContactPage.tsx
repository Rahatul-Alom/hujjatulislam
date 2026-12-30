'use client';

import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { telHref, useSiteContact } from '../lib/siteContact';
import { Mail, MapPin, Phone, Send, Check } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { t, language } = useLanguage();
  const contact = useSiteContact();
  const L = {
    email: { bn: 'ইমেইল', ar: 'البريد الإلكتروني', en: 'Email Address' },
    phone: { bn: 'মোবাইল', ar: 'الجوال', en: 'Phone' },
  } as const;
  const lk = (language === 'bn' || language === 'ar' ? language : 'en') as 'bn' | 'ar' | 'en';
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [website, setWebsite] = useState(''); // honeypot: real people never fill this
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setError('');
    if (website) { // bot: pretend success
      setSent(true);
      return;
    }
    setSending(true);
    try {
      await api.submitContactMessage(formData);
      setSent(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err: any) {
      setError(err?.message || 'Could not send your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-20 space-y-12">
      <div className="border-b border-stone-200 pb-6 space-y-2">
        <span className="text-xs uppercase tracking-widest text-emerald-900 font-semibold font-sans">
          Communication & Feedback
        </span>
        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-stone-900">
          {t.nav.contact}
        </h1>
        <p className="text-stone-600 text-sm">
          Feel free to reach out with scholarly inquiries, article submissions, or reader feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-6 text-xs sm:text-sm text-stone-600">
          {/* phone and e-mail come from Admin → ওয়েবসাইট সেটিংস */}
          {contact.phone && (
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-emerald-900 mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-stone-900">{L.phone[lk]}</p>
                <a href={telHref(contact.phone)} dir="ltr" data-no-autotranslate className="tabular-nums hover:text-emerald-800">
                  {contact.phone}
                </a>
              </div>
            </div>
          )}

          {contact.email && (
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-emerald-900 mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-stone-900">{L.email[lk]}</p>
                <a href={`mailto:${contact.email}`} dir="ltr" data-no-autotranslate className="break-all hover:text-emerald-800">
                  {contact.email}
                </a>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-emerald-900 mt-1 shrink-0" />
            <div>
              <p className="font-semibold text-stone-900">Editorial Council</p>
              <p>Dhaka, Bangladesh · Cairo, Egypt</p>
            </div>
          </div>

          <div className="p-4 bg-stone-100 border border-stone-200 rounded-sm text-xs leading-relaxed text-stone-700">
            For academic submissions, please provide relevant references and biographical credentials.
          </div>
        </div>

        <div className="md:col-span-7 bg-white p-6 sm:p-8 border border-stone-200 rounded-sm shadow-2xs">
          {sent ? (
            <div className="py-10 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                <Check className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-xl font-bold text-stone-900">Message Received</h3>
              <p className="text-xs text-stone-600">
                Jazakallahu Khayran. Our editorial team will review your inquiry shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-stone-700 font-medium mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  maxLength={200}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-medium mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-medium mb-1">Message</label>
                <textarea
                  required
                  minLength={5}
                  maxLength={4000}
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-200 rounded-md focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }}>
                <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
              </div>

              {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}

              <button
                type="submit"
                disabled={sending}
                className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-white bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 rounded-md transition-colors shadow-xs"
              >
                {sending ? '…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
