'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { localePath } from '../lib/i18n';

type Section = { h: string; p: string[] };
type Doc = { intro: string; sections: Section[]; updated: string; contact: string };

/* ----------------------------------------------------------------------------
 * গোপনীয়তা নীতি — keep this in step with how the site actually works
 * (cookieless counting in migration 009, Q&A in 006, AI chat in /api/chat).
 * -------------------------------------------------------------------------- */
const PRIVACY: Record<'bn' | 'en' | 'ar', Doc> = {
  bn: {
    intro:
      'হুজ্জাতুল ইসলাম (حجة الإسلام) একটি অলাভজনক দ্বীনি জ্ঞানভিত্তিক ওয়েবসাইট। পাঠকের গোপনীয়তা রক্ষা আমরা আমানত মনে করি। এই নীতিতে জানানো হলো আমরা কোন তথ্য নিই, কেন নিই, কতদিন রাখি এবং এ বিষয়ে আপনার কী অধিকার আছে।',
    sections: [
      {
        h: '১. যা আমরা করি না',
        p: [
          'এই সাইটে কোনো বিজ্ঞাপন নেই। আমরা কারো ব্যক্তিগত তথ্য বিক্রি করি না, ভাড়া দিই না বা বিজ্ঞাপনদাতাকে দিই না।',
          'Google Analytics, Facebook Pixel বা এ ধরনের কোনো তৃতীয় পক্ষের ট্র্যাকার আমরা ব্যবহার করি না।',
        ],
      },
      {
        h: '২. ভিজিটর গণনা (কুকি ছাড়া)',
        p: [
          'কতজন পাঠক সাইটে আসেন এবং কোন লেখা বেশি পড়া হয়, তা জানতে আমরা শুধু পাতার ঠিকানা ও সাইটের ভাষা গ্রহণ করি। এর জন্য আপনার ডিভাইসে কোনো কুকি বা আইডি রাখা হয় না।',
          'একজন পাঠককে দিনে একবার গোনার জন্য আমাদের ডাটাবেস আপনার IP ঠিকানা, ব্রাউজারের নাম এবং প্রতিদিন বদলানো একটি গোপন সংখ্যা (সল্ট) মিলিয়ে একটি বেনামি কোড (হ্যাশ) তৈরি করে। শুধু এই কোডটি রাখা হয়, IP ঠিকানা কোথাও সংরক্ষণ করা হয় না। দুই দিনের মধ্যে সল্ট মুছে ফেলা হয়, তাই পরে এই কোড থেকে কাউকে চেনা বা এক দিনের সাথে অন্য দিন মেলানো সম্ভব নয়।',
          'বট ও স্বয়ংক্রিয় ব্রাউজার গোনা হয় না, আর পাতা অন্তত তিন সেকেন্ড খোলা না থাকলেও গোনা হয় না। আপনার ব্রাউজারে "Do Not Track" বা "Global Privacy Control" চালু থাকলে আপনাকে একেবারেই গোনা হয় না।',
          'গণনার তথ্য সর্বোচ্চ ১৩ মাস রাখা হয়, তারপর আপনা-আপনি মুছে যায়।',
        ],
      },
      {
        h: '৩. কুকি ও ব্রাউজার স্টোরেজ',
        p: [
          'সাইট চালাতে যা একান্ত প্রয়োজন, শুধু সেটুকুই আপনার ব্রাউজারে রাখা হয়: লগইন করলে আপনার লগইন সেশন, আর আপনার বেছে নেওয়া কিছু পছন্দ (যেমন ভাষা, নামাজের সময়ের শহর)। এগুলো ট্র্যাকিংয়ের জন্য নয়, তাই এর জন্য আলাদা সম্মতি চাওয়া হয় না। ব্রাউজারের সেটিং থেকে এগুলো যেকোনো সময় মুছে দিতে পারেন।',
        ],
      },
      {
        h: '৪. অ্যাকাউন্ট',
        p: [
          'অ্যাকাউন্ট খুললে আপনার নাম, ইমেইল ও পাসওয়ার্ড নেওয়া হয়। পাসওয়ার্ড এনক্রিপ্ট করা অবস্থায় রাখা হয়, আমরা নিজেরাও তা দেখতে পাই না। Google দিয়ে লগইন করলে Google থেকে শুধু আপনার নাম, ইমেইল ও প্রোফাইল ছবি পাওয়া যায়।',
          'ইমেইল শুধু লগইন, পাসওয়ার্ড পুনরুদ্ধার ও জরুরি প্রয়োজনে যোগাযোগের জন্য ব্যবহার হয়, কোনো প্রচারণার জন্য নয়।',
        ],
      },
      {
        h: '৫. মন্তব্য ও লাইক',
        p: ['আপনার মন্তব্য আপনার প্রদর্শিত নামসহ সবার জন্য প্রকাশিত হয়। কোন লেখায় লাইক দিয়েছেন তা আপনার অ্যাকাউন্টের সাথে রাখা হয়, যাতে একজন একবারই লাইক দিতে পারেন।'],
      },
      {
        h: '৬. সুওয়াল-জওয়াব',
        p: [
          'প্রশ্ন পাঠানোর সময় আপনার নাম, মোবাইল নম্বর, ঠিকানা ও প্রশ্ন নেওয়া হয়। এগুলো শুধু উত্তরদাতা আলেম ও অ্যাডমিন দেখতে পারেন। নতুন প্রশ্ন এলে তা অ্যাডমিনকে টেলিগ্রাম মেসেজের মাধ্যমেও জানানো হয়।',
          'উত্তরসহ প্রশ্ন প্রকাশ করা হলে আপনার মোবাইল নম্বর ও ঠিকানা কখনো প্রকাশ করা হয় না। নাম গোপন রাখতে বললে নামও প্রকাশ করা হয় না।',
        ],
      },
      {
        h: '৭. AI সহকারী (লাইভ চ্যাট)',
        p: [
          'লাইভ চ্যাটের AI সহকারীকে যা লেখেন, উত্তর তৈরির জন্য তা আমাদের নির্বাচিত AI সেবায় (Anthropic Claude, OpenAI ChatGPT অথবা Google Gemini) পাঠানো হয়। আমাদের সার্ভারে এই কথোপকথন সংরক্ষণ করা হয় না, তবে সংশ্লিষ্ট AI সেবা তাদের নিজস্ব নীতি অনুযায়ী কিছু সময় রাখতে পারে।',
          'তাই চ্যাটে মোবাইল নম্বর, পাসওয়ার্ড, অসুস্থতার বিবরণের মতো ব্যক্তিগত বা গোপন তথ্য লিখবেন না।',
        ],
      },
      {
        h: '৮. যেসব সেবা আমরা ব্যবহার করি',
        p: [
          'সাইটটি চালাতে কিছু বিশ্বস্ত সেবা ব্যবহার করা হয়: Supabase (ডাটাবেস ও লগইন), হোস্টিং প্রতিষ্ঠান (যেমন Vercel), Google (Google দিয়ে লগইন), Telegram (অ্যাডমিনকে নোটিফিকেশন) এবং উপরে উল্লেখিত AI সেবা। এরা শুধু তাদের কাজের জন্য যতটুকু দরকার ততটুকু তথ্যই পায়।',
        ],
      },
      {
        h: '৯. তথ্যের নিরাপত্তা',
        p: ['সব যোগাযোগ HTTPS দিয়ে এনক্রিপ্ট করা। ডাটাবেসে প্রতিটি টেবিলে আলাদা অনুমতির নিয়ম আছে, যাতে কেউ অন্যের ব্যক্তিগত তথ্য দেখতে না পারে। তবু ইন্টারনেটে কোনো ব্যবস্থাই শতভাগ নিরাপদ নয়।'],
      },
      {
        h: '১০. আপনার অধিকার',
        p: [
          'আপনার সম্পর্কে আমাদের কাছে কী তথ্য আছে তা জানতে, ভুল সংশোধন করতে, কিংবা অ্যাকাউন্ট ও তার সব তথ্য মুছে ফেলতে চাইলে আমাদের সাথে যোগাযোগ করুন। যুক্তিসংগত সময়ের মধ্যে আমরা ব্যবস্থা নেব।',
        ],
      },
      {
        h: '১১. শিশুদের গোপনীয়তা',
        p: ['১৩ বছরের কম বয়সীরা অভিভাবকের অনুমতি ছাড়া অ্যাকাউন্ট খুলবে না বা প্রশ্ন পাঠাবে না। এমন কোনো তথ্য আমাদের কাছে এসেছে জানলে তা মুছে ফেলা হবে।'],
      },
      {
        h: '১২. নীতির পরিবর্তন',
        p: ['প্রয়োজনে এই নীতি হালনাগাদ করা হতে পারে। বড় কোনো পরিবর্তন হলে সাইটে জানানো হবে। নিচে সর্বশেষ হালনাগাদের তারিখ দেওয়া আছে।'],
      },
    ],
    updated: 'সর্বশেষ হালনাগাদ: ৩০ ডিসেম্বর ২০২৬',
    contact: 'প্রশ্ন বা অনুরোধের জন্য যোগাযোগ পাতা দেখুন',
  },
  en: {
    intro:
      'Hujjatul Islam (حجة الإسلام) is a non-profit Islamic knowledge website. We treat our readers’ privacy as a trust (amanah). This policy explains what we collect, why, how long we keep it and what rights you have.',
    sections: [
      { h: '1. What we don’t do', p: ['There are no ads on this site. We never sell, rent or share personal data with advertisers, and we use no third-party trackers such as Google Analytics or Facebook Pixel.'] },
      {
        h: '2. Visitor counting (no cookies)',
        p: [
          'To know how many people read the site and which articles are read most, we record only the page address and the site language. No cookie or identifier is stored on your device.',
          'To count each reader once per day, our database combines your IP address, browser name and a secret value (salt) that changes every day into an anonymous code (hash). Only that code is kept; the IP address is never stored. Salts are deleted within two days, so the code can’t later be traced to anyone or linked across days.',
          'Bots, automated browsers and pages open for less than three seconds are not counted. If your browser sends “Do Not Track” or “Global Privacy Control”, you are not counted at all. Counting data is deleted after 13 months.',
        ],
      },
      { h: '3. Cookies and browser storage', p: ['Only what the site needs is kept in your browser: your sign-in session when you log in and a few preferences you choose (such as language or your city for prayer times). None of it is used for tracking.'] },
      { h: '4. Accounts', p: ['An account needs your name, e-mail and a password (stored encrypted; we can’t see it). Signing in with Google gives us only your name, e-mail and profile picture. Your e-mail is used only for sign-in, password recovery and essential notices.'] },
      { h: '5. Comments and likes', p: ['Comments are public under your display name. Likes are linked to your account so each person can like a post once.'] },
      { h: '6. Questions (Q&A)', p: ['A question needs your name, mobile number, address and the question. Only the answering scholar and admins see them, and admins are also notified of new questions by Telegram. When an answer is published your number and address are never shown, and your name is hidden if you asked for that.'] },
      { h: '7. AI assistant (live chat)', p: ['What you type to the AI assistant is sent to our chosen AI provider (Anthropic Claude, OpenAI ChatGPT or Google Gemini) to write the answer. We don’t store these chats on our server, but the provider may keep them for a time under its own policy. Please don’t share private details in the chat.'] },
      { h: '8. Services we use', p: ['Supabase (database and sign-in), our hosting provider (such as Vercel), Google (Google sign-in), Telegram (admin notifications) and the AI providers above. Each receives only what its job needs.'] },
      { h: '9. Security', p: ['All traffic is encrypted with HTTPS, and every database table has access rules so no one can read another person’s private data. No system on the internet is completely secure, however.'] },
      { h: '10. Your rights', p: ['Contact us to see the data we hold about you, correct it, or delete your account and all its data.'] },
      { h: '11. Children', p: ['Children under 13 should not create an account or send questions without a parent’s permission. We delete such data when we learn of it.'] },
      { h: '12. Changes', p: ['We may update this policy; important changes will be announced on the site.'] },
    ],
    updated: 'Last updated: 30 December 2026',
    contact: 'For questions or requests, see the contact page',
  },
  ar: {
    intro: 'حجة الإسلام موقع علمي إسلامي غير ربحي، ونَعُدّ خصوصية القرّاء أمانة. توضح هذه السياسة ما نجمعه ولماذا ومدة الاحتفاظ به وحقوقك.',
    sections: [
      { h: '١. ما لا نفعله', p: ['لا إعلانات في الموقع، ولا نبيع البيانات الشخصية أو نشاركها، ولا نستخدم أدوات تتبّع من أطراف ثالثة.'] },
      { h: '٢. عدّ الزوّار دون ملفات تعريف الارتباط', p: ['نسجّل عنوان الصفحة ولغة الموقع فقط، دون حفظ أي ملف أو معرّف على جهازك. لعدّ القارئ مرة واحدة يوميًا تُنشئ قاعدة البيانات رمزًا مجهولًا من عنوان IP واسم المتصفح وقيمة سرية تتغير يوميًا، ولا يُحفظ عنوان IP نفسه، وتُحذف القيمة السرية خلال يومين. لا تُعدّ الروبوتات ولا الصفحات المفتوحة أقل من ثلاث ثوانٍ، ونحترم إعداد «عدم التتبّع». تُحذف بيانات العدّ بعد ١٣ شهرًا.'] },
      { h: '٣. الحسابات والتعليقات', p: ['يتطلب الحساب الاسم والبريد وكلمة مرور مشفّرة. التعليقات عامة باسمك المعروض.'] },
      { h: '٤. الأسئلة', p: ['يُطلب الاسم ورقم الجوال والعنوان والسؤال، ولا يراها إلا المجيب والمشرفون (ويُبلَّغ المشرف عبر تيليجرام). لا يُنشر رقمك ولا عنوانك أبدًا.'] },
      { h: '٥. المساعد الذكي', p: ['تُرسل رسائلك إلى مزوّد الذكاء الاصطناعي المختار (Claude أو ChatGPT أو Gemini) لكتابة الرد، ولا نحفظ المحادثات على خادمنا. لا تكتب معلومات خاصة.'] },
      { h: '٦. حقوقك', p: ['تواصل معنا للاطلاع على بياناتك أو تصحيحها أو حذف حسابك.'] },
    ],
    updated: 'آخر تحديث: ٣٠ ديسمبر ٢٠٢٦',
    contact: 'للاستفسار راجع صفحة التواصل',
  },
};

/* ----------------------------------------------------------------------------
 * শর্তাবলী ও নীতিমালা
 * -------------------------------------------------------------------------- */
const TERMS: Record<'bn' | 'en' | 'ar', Doc> = {
  bn: {
    intro: 'হুজ্জাতুল ইসলাম ওয়েবসাইট ব্যবহার করে আপনি নিচের শর্তাবলী ও নীতিমালা মেনে চলতে সম্মত হচ্ছেন। এগুলো মেনে নিতে না চাইলে অনুগ্রহ করে সাইটটি ব্যবহার করবেন না।',
    sections: [
      {
        h: '১. সাইটের উদ্দেশ্য',
        p: [
          'পবিত্র কুরআন শরীফ ও পবিত্র সুন্নাহ শরীফের আলোকে বিশুদ্ধ দ্বীনি জ্ঞান প্রচার করাই এই সাইটের উদ্দেশ্য। সব লেখা শিক্ষামূলক ও সাধারণ দিকনির্দেশনার জন্য।',
          'কোনো লেখা ব্যক্তিগত ফতওয়ার বিকল্প নয়। তালাক, মীরাছ, ব্যবসায়িক চুক্তি, চিকিৎসা বা বিরোধের মতো নির্দিষ্ট ব্যক্তিগত বিষয়ে একজন যোগ্য আলেমের সাথে সরাসরি পরামর্শ করুন।',
        ],
      },
      {
        h: '২. AI সহকারী',
        p: ['লাইভ চ্যাটের AI সহকারী একটি স্বয়ংক্রিয় প্রোগ্রাম, মুফতী বা মানুষ নয়। এর উত্তরে ভুল থাকতে পারে, তাই একে ফতওয়া হিসেবে গ্রহণ করবেন না। গুরুত্বপূর্ণ বিষয়ে "সুওয়াল-জওয়াব" পাতায় প্রশ্ন পাঠান।'],
      },
      {
        h: '৩. অ্যাকাউন্ট',
        p: [
          'অ্যাকাউন্ট খুলতে সঠিক নাম ও ইমেইল দিতে হবে। পাসওয়ার্ড গোপন রাখার দায়িত্ব আপনার; আপনার অ্যাকাউন্ট থেকে করা সব কাজের দায়ও আপনার।',
          'অন্যের নাম বা পরিচয় ব্যবহার করে অ্যাকাউন্ট খোলা নিষিদ্ধ। নিয়ম ভঙ্গ করলে অ্যাকাউন্ট সাময়িক বা স্থায়ীভাবে বন্ধ করা হতে পারে।',
        ],
      },
      {
        h: '৪. মন্তব্য ও আচরণবিধি',
        p: [
          'মন্তব্যে শালীনতা ও আদব বজায় রাখুন। নিচের বিষয়গুলো নিষিদ্ধ: গালি বা অশ্লীল ভাষা; কোনো ব্যক্তি, আলেম বা দলের প্রতি বিদ্বেষ ও কটূক্তি; সাম্প্রদায়িক উসকানি; মিথ্যা বা বানোয়াট হাদীছ প্রচার; বিজ্ঞাপন, স্প্যাম বা অপ্রাসঙ্গিক লিংক; নিজের বা অন্যের ব্যক্তিগত তথ্য (মোবাইল নম্বর, ঠিকানা) প্রকাশ।',
          'এসব নিয়ম ভঙ্গকারী মন্তব্য পূর্ব নোটিশ ছাড়াই মুছে ফেলা হতে পারে। মন্তব্যে প্রকাশিত মতামত মন্তব্যকারীর নিজস্ব, সাইটের নয়।',
        ],
      },
      {
        h: '৫. সুওয়াল পাঠানো',
        p: [
          'প্রশ্ন পাঠাতে লগইন করতে হয় এবং সঠিক তথ্য দিতে হয়। সব প্রশ্নের উত্তর দেওয়া বা নির্দিষ্ট সময়ের মধ্যে উত্তর দেওয়ার নিশ্চয়তা নেই।',
          'প্রশ্ন ও উত্তর সবার উপকারের জন্য প্রয়োজনীয় সম্পাদনাসহ প্রকাশ করা হতে পারে। আপনার মোবাইল নম্বর ও ঠিকানা কখনো প্রকাশ করা হয় না।',
        ],
      },
      {
        h: '৬. লেখার স্বত্ব ও শেয়ার করা',
        p: [
          'এই সাইটের মৌলিক লেখা, অনুবাদ ও সম্পাদনার স্বত্ব হুজ্জাতুল ইসলামের। দ্বীনি প্রচারের উদ্দেশ্যে, অবাণিজ্যিকভাবে, লেখা পরিবর্তন না করে এবং উৎসের লিংকসহ শেয়ার করা যাবে।',
          'অনুমতি ছাড়া সম্পূর্ণ লেখা কপি করে অন্য ওয়েবসাইট, বই বা বাণিজ্যিক কাজে প্রকাশ করা যাবে না।',
        ],
      },
      {
        h: '৭. অন্য সাইটের লিংক',
        p: ['লেখায় অন্য ওয়েবসাইটের লিংক থাকতে পারে। সেসব সাইটের বিষয়বস্তু বা গোপনীয়তা নীতির দায় আমাদের নয়।'],
      },
      {
        h: '৮. দায়ের সীমা',
        p: ['লেখাগুলো সঠিক রাখতে আমরা সর্বোচ্চ চেষ্টা করি, তবু মানবীয় ভুল থাকতে পারে। কোনো ভুল চোখে পড়লে আমাদের জানান, যাচাই করে সংশোধন করা হবে ইনশাআল্লাহ। সাইটের তথ্য ব্যবহার থেকে উদ্ভূত কোনো ক্ষতির দায় সাইট কর্তৃপক্ষ বহন করবে না।'],
      },
      {
        h: '৯. সেবা পরিবর্তন',
        p: ['আমরা যেকোনো সময় সাইটের কোনো অংশ পরিবর্তন, স্থগিত বা বন্ধ করতে পারি, এবং প্রয়োজনে এই শর্তাবলী হালনাগাদ করতে পারি। হালনাগাদের পর সাইট ব্যবহার চালিয়ে গেলে আপনি নতুন শর্ত মেনে নিয়েছেন বলে ধরা হবে।'],
      },
      {
        h: '১০. প্রযোজ্য আইন',
        p: ['এই শর্তাবলী বাংলাদেশের প্রচলিত আইন অনুযায়ী পরিচালিত হবে।'],
      },
    ],
    updated: 'সর্বশেষ হালনাগাদ: ৩০ ডিসেম্বর ২০২৬',
    contact: 'কোনো প্রশ্ন থাকলে যোগাযোগ পাতা দেখুন',
  },
  en: {
    intro: 'By using Hujjatul Islam you agree to these terms. If you don’t agree, please don’t use the site.',
    sections: [
      { h: '1. Purpose', p: ['The site shares Islamic knowledge in the light of the Quran and Sunnah, for education and general guidance. No article replaces a personal fatwa: for divorce, inheritance, contracts, medical matters or disputes, consult a qualified scholar.'] },
      { h: '2. AI assistant', p: ['The live-chat AI assistant is an automated program, not a mufti or a person. Its answers can be wrong; don’t treat them as fatwas. Send important questions through the Q&A page.'] },
      { h: '3. Accounts', p: ['Use your real name and e-mail, keep your password secret and don’t impersonate anyone. Accounts that break these rules may be suspended or closed.'] },
      { h: '4. Comments and conduct', p: ['Keep comments courteous. Not allowed: abuse or vulgarity; attacks on any person, scholar or group; sectarian incitement; spreading fabricated hadith; ads, spam or irrelevant links; posting anyone’s personal details. Such comments may be removed without notice. Comments are the views of their authors.'] },
      { h: '5. Questions', p: ['Sending a question requires sign-in and accurate details. We can’t promise to answer every question or by a set time. Questions and answers may be published, edited for clarity; your number and address are never published.'] },
      { h: '6. Copyright and sharing', p: ['Original articles, translations and editing belong to Hujjatul Islam. You may share them for non-commercial da‘wah, unchanged and with a link to the source. Republishing whole articles elsewhere needs permission.'] },
      { h: '7. Links, liability and changes', p: ['We are not responsible for other sites we link to. We try hard to be accurate but mistakes are possible; please tell us and we will correct them. We may change the site or these terms at any time. These terms are governed by the laws of Bangladesh.'] },
    ],
    updated: 'Last updated: 30 December 2026',
    contact: 'For questions, see the contact page',
  },
  ar: {
    intro: 'باستخدامك موقع حجة الإسلام فإنك توافق على هذه الشروط.',
    sections: [
      { h: '١. الغرض', p: ['ينشر الموقع العلم الشرعي في ضوء الكتاب والسنة للتعليم والإرشاد العام، ولا يغني عن الفتوى الشخصية من عالم مؤهل.'] },
      { h: '٢. المساعد الذكي', p: ['المساعد برنامج آلي وليس مفتيًا، وقد يخطئ؛ فلا تعدّ أجوبته فتوى.'] },
      { h: '٣. الحسابات والتعليقات', p: ['استخدم اسمك الحقيقي، والتزم بالأدب في التعليقات. يُمنع السب والطعن والتحريض الطائفي ونشر الأحاديث الموضوعة والإعلانات والبيانات الشخصية، وتُحذف المخالفات دون إشعار.'] },
      { h: '٤. الحقوق والمشاركة', p: ['يجوز نشر المقالات لأغراض دعوية غير تجارية دون تعديل مع ذكر المصدر، ويحتاج النشر الكامل في مواقع أخرى إلى إذن.'] },
      { h: '٥. التعديلات', p: ['قد نعدّل الموقع أو هذه الشروط في أي وقت.'] },
    ],
    updated: 'آخر تحديث: ٣٠ ديسمبر ٢٠٢٦',
    contact: 'للاستفسار راجع صفحة التواصل',
  },
};

export const LegalPage: React.FC<{ type: 'privacy' | 'terms' }> = ({ type }) => {
  const { t, language } = useLanguage();
  const lang = (['bn', 'en', 'ar'] as const).includes(language as any) ? (language as 'bn' | 'en' | 'ar') : 'bn';
  const doc = (type === 'privacy' ? PRIVACY : TERMS)[lang];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="border-b border-stone-200 pb-5 space-y-2">
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-stone-900">
          {type === 'privacy' ? t.footer.privacyPolicy : t.footer.termsOfService}
        </h1>
        <p className="text-sm text-stone-500">{doc.updated}</p>
      </div>

      <div className="text-stone-700 space-y-7 text-[15.5px] sm:text-base leading-[1.85]">
        <p className="text-stone-800">{doc.intro}</p>
        {doc.sections.map((s) => (
          <section key={s.h} className="space-y-2.5">
            <h2 className="font-editorial text-xl font-bold text-stone-900">{s.h}</h2>
            {s.p.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </section>
        ))}
        <p className="pt-4 border-t border-stone-100 text-sm">
          <Link href={localePath(lang, '/contact')} className="text-emerald-800 font-semibold hover:underline">
            {doc.contact} →
          </Link>
        </p>
      </div>
    </div>
  );
};
