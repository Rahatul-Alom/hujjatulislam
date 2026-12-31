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
        h: '১. বিজ্ঞাপন সংক্রান্ত',
        p: [
          'এই সাইটে টি সম্পূর্ণ দ্বীনি ইলিম-তা’লীম এর উদ্দেশ্যে বানানো। এখানে যে কোন ধরনের আর্থিক অংশগ্রহনের মাধ্যমে ছদক্বায়ে জারিয়ার নেকী হাছিল করুন। আমরা শুধুমাত্র শরীয়তসম্মত হালাল প্রতিষ্ঠানের বিজ্ঞাপন গ্রহণ করে থাকি, কোন ধরনের হারাম,নিষিদ্ধ, ক্ষতিকর প্রতিষ্ঠানের বিজ্ঞাপন নেয়া হয় না। এবং প্রানীর ছবি ও ভিডিও যুক্ত কোন বিজ্ঞাপন প্রদর্শন করা হয় না।',
          'আনপার হালাল প্রতিষ্ঠানের বিজ্ঞাপন দিতে সরাসরি পরিচালকের সাথে যোগাযোগ করুন।',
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
          'লাইভ চ্যাটের AI সহকারীকে যা লেখেন, উত্তর তৈরির জন্য তা আমাদের নির্বাচিত AI সেবায় পাঠানো হয়। আমাদের সার্ভারে এই কথোপকথন সংরক্ষণ করা হয় না, তবে সংশ্লিষ্ট AI সেবা তাদের নিজস্ব নীতি অনুযায়ী কিছু সময় রাখতে পারে। এবং ইসলামিক প্রশ্ন ছাড়া আর কিছুর উত্তর দেয় না।',
          'তাই চ্যাটে মোবাইল নম্বর, পাসওয়ার্ড, অসুস্থতার বিবরণের মতো ব্যক্তিগত বা গোপন তথ্য লিখবেন না।',
        ],
      },
      {
        h: '৮. যেসব সেবা আমরা ব্যবহার করি',
        p: [
          'সাইটটি চালাতে কিছু বিশ্বস্ত সেবা ব্যবহার করা হয়: Google (Google দিয়ে লগইন), Telegram (অ্যাডমিনকে নোটিফিকেশন) এবং উপরে উল্লেখিত AI সেবা। এরা শুধু তাদের কাজের জন্য যতটুকু দরকার ততটুকু তথ্যই পায়।',
        ],
      },
      {
        h: '৯. তথ্যের নিরাপত্তা',
        p: ['সব যোগাযোগ HTTPS দিয়ে এনক্রিপ্ট করা। যাতে কেউ অন্যের ব্যক্তিগত তথ্য দেখতে না পারে। তবু ইন্টারনেটে কোনো ব্যবস্থাই শতভাগ নিরাপদ নয়।'],
      },
      {
        h: '১০. আপনার অধিকার',
        p: [
          'আপনার সম্পর্কে আমাদের কাছে কী তথ্য আছে তা জানতে, ভুল সংশোধন করতে, কিংবা অ্যাকাউন্ট ও তার সব তথ্য মুছে ফেলতে চাইলে আমাদের সাথে যোগাযোগ করুন। যুক্তিসংগত সময়ের মধ্যে আমরা ব্যবস্থা নেব।',
        ],
      },
      {
        h: '১১. নীতির পরিবর্তন',
        p: ['প্রয়োজনে এই নীতি হালনাগাদ করা হতে পারে। বড় কোনো পরিবর্তন হলে সাইটে জানানো হবে। নিচে সর্বশেষ হালনাগাদের তারিখ দেওয়া আছে।'],
      },
    ],
    updated: 'সর্বশেষ হালনাগাদ: ৩১ ডিসেম্বর ২০২৬',
    contact: 'প্রশ্ন বা অনুরোধের জন্য যোগাযোগ পাতা দেখুন',
  },
  en: {
    intro:
      'Hujjatul Islam (حجة الإسلام) is a non-profit website of Islamic knowledge. We regard protecting our readers’ privacy as a trust (amanah). This policy explains what information we collect, why we collect it, how long we keep it and what rights you have.',
    sections: [
      {
        h: '1. About advertising',
        p: [
          'This site was made purely for the purpose of teaching and spreading Islamic knowledge. Earn the reward of sadaqah jariyah (ongoing charity) by taking part financially in any way. We accept advertisements only from Shariah-compliant, halal businesses; we do not accept advertisements from any haram, prohibited or harmful business. No advertisement containing pictures or videos of living beings is shown.',
          'To advertise your halal business, contact the director directly.',
        ],
      },
      {
        h: '2. Visitor counting (without cookies)',
        p: [
          'To know how many readers visit the site and which articles are read most, we record only the page address and the site language. No cookie or identifier is stored on your device for this.',
          'To count each reader once per day, our database combines your IP address, your browser’s name and a secret value (salt) that changes every day into an anonymous code (hash). Only this code is kept; the IP address is not stored anywhere. Salts are deleted within two days, so the code can never later be used to recognise anyone or to link one day with another.',
          'Bots and automated browsers are not counted, nor is a page that stays open for less than three seconds. If “Do Not Track” or “Global Privacy Control” is turned on in your browser, you are not counted at all.',
          'Counting data is kept for at most 13 months and is then deleted automatically.',
        ],
      },
      {
        h: '3. Cookies and browser storage',
        p: [
          'Only what is strictly needed to run the site is kept in your browser: your sign-in session when you log in, and a few preferences you choose (such as the language or your city for prayer times). These are not used for tracking, so no separate consent is asked for them. You can delete them at any time from your browser’s settings.',
        ],
      },
      {
        h: '4. Accounts',
        p: [
          'When you create an account, your name, e-mail and password are collected. The password is stored encrypted; even we cannot see it. If you sign in with Google, we receive only your name, e-mail and profile picture from Google.',
          'Your e-mail is used only for signing in, recovering your password and contacting you when truly necessary, never for promotion.',
        ],
      },
      {
        h: '5. Comments and likes',
        p: ['Your comments are published for everyone together with your display name. Which articles you have liked is kept with your account, so that each person can like an article only once.'],
      },
      {
        h: '6. Questions and answers (Suwal-Jawab)',
        p: [
          'When you send a question, your name, mobile number, address and the question are collected. Only the answering scholar and the admins can see them. When a new question arrives, the admin is also notified by a Telegram message.',
          'When a question is published with its answer, your mobile number and address are never published. If you ask for your name to be kept hidden, your name is not published either.',
        ],
      },
      {
        h: '7. AI assistant (live chat)',
        p: [
          'What you write to the live-chat AI assistant is sent to the AI service we have chosen so that it can write the answer. These conversations are not stored on our server, but the AI service may keep them for some time under its own policy. The assistant answers nothing except Islamic questions.',
          'So please do not write personal or private information in the chat, such as your mobile number, passwords or details of an illness.',
        ],
      },
      {
        h: '8. Services we use',
        p: [
          'A few trusted services are used to run the site: Google (signing in with Google), Telegram (notifications to the admin) and the AI service mentioned above. Each receives only as much information as its task needs.',
        ],
      },
      {
        h: '9. Information security',
        p: ['All communication is encrypted with HTTPS, so that no one can see another person’s private information. Even so, no system on the internet is one hundred percent secure.'],
      },
      {
        h: '10. Your rights',
        p: [
          'If you want to know what information we hold about you, have a mistake corrected, or have your account and all its information deleted, please contact us. We will act within a reasonable time.',
        ],
      },
      {
        h: '11. Changes to this policy',
        p: ['This policy may be updated when needed. Any major change will be announced on the site. The date of the latest update is given above.'],
      },
    ],
    updated: 'Last updated: 31 December 2026',
    contact: 'For questions or requests, see the contact page',
  },
  ar: {
    intro:
      'حجة الإسلام موقع علمي شرعي غير ربحي، ونَعُدّ حماية خصوصية القرّاء أمانة. توضّح هذه السياسة ما نجمعه من معلومات، ولماذا نجمعها، ومدة الاحتفاظ بها، وما لك من حقوق في ذلك.',
    sections: [
      {
        h: '١. بخصوص الإعلانات',
        p: [
          'أُنشئ هذا الموقع لغرض تعليم العلم الشرعي ونشره فحسب. فاكسب أجر الصدقة الجارية بالمشاركة المالية فيه بأي وجه من الوجوه. ولا نقبل الإعلانات إلا من المؤسسات الحلال الموافقة للشريعة، ولا نقبل إعلانات أي مؤسسة محرّمة أو ممنوعة أو ضارّة، ولا نعرض أي إعلان يحتوي على صور أو مقاطع فيديو لذوات الأرواح.',
          'للإعلان عن مؤسستك الحلال تواصل مع المدير مباشرة.',
        ],
      },
      {
        h: '٢. عدّ الزوّار (دون ملفات تعريف الارتباط)',
        p: [
          'لمعرفة عدد القرّاء الذين يزورون الموقع وأي المقالات أكثر قراءة، لا نسجّل إلا عنوان الصفحة ولغة الموقع، ولا يُحفظ لذلك أي ملف تعريف ارتباط أو معرّف على جهازك.',
          'ولعدّ القارئ مرة واحدة في اليوم، تُنشئ قاعدة بياناتنا رمزًا مجهول الهوية (تجزئة) من عنوان IP الخاص بك واسم متصفحك وقيمة سرية تتغيّر كل يوم. ولا يُحفظ إلا هذا الرمز، ولا يُخزَّن عنوان IP في أي مكان. وتُحذف القيمة السرية خلال يومين، فلا يمكن بعد ذلك التعرّف على أحد من هذا الرمز ولا ربط يوم بآخر.',
          'لا تُعدّ الروبوتات ولا المتصفحات الآلية، ولا الصفحة التي تبقى مفتوحة أقل من ثلاث ثوانٍ. وإذا كان إعداد «عدم التتبّع» أو «التحكّم العام في الخصوصية» مفعّلًا في متصفحك فلا تُعدّ إطلاقًا.',
          'تُحفظ بيانات العدّ ثلاثة عشر شهرًا على الأكثر، ثم تُحذف تلقائيًا.',
        ],
      },
      {
        h: '٣. ملفات تعريف الارتباط وتخزين المتصفح',
        p: [
          'لا يُحفظ في متصفحك إلا ما لا بدّ منه لتشغيل الموقع: جلسة الدخول إذا سجّلت دخولك، وبعض التفضيلات التي تختارها (كاللغة ومدينتك لمواقيت الصلاة). وهذه لا تُستعمل للتتبّع، فلا يُطلب لها إذن مستقل، ويمكنك حذفها متى شئت من إعدادات المتصفح.',
        ],
      },
      {
        h: '٤. الحساب',
        p: [
          'عند إنشاء حساب يُؤخذ اسمك وبريدك الإلكتروني وكلمة المرور. وتُحفظ كلمة المرور مشفّرة فلا نستطيع نحن أنفسنا رؤيتها. وإذا دخلت بحساب Google فلا نحصل من Google إلا على اسمك وبريدك وصورة ملفك الشخصي.',
          'يُستعمل البريد الإلكتروني للدخول واستعادة كلمة المرور والتواصل عند الضرورة فقط، لا للترويج.',
        ],
      },
      {
        h: '٥. التعليقات والإعجابات',
        p: ['تُنشر تعليقاتك للجميع مع اسمك المعروض. ويُحفظ ما أعجبك من المقالات مع حسابك، حتى لا يُعجب الشخص الواحد بالمقالة إلا مرة واحدة.'],
      },
      {
        h: '٦. السؤال والجواب',
        p: [
          'عند إرسال سؤال يُؤخذ اسمك ورقم جوالك وعنوانك والسؤال، ولا يراها إلا العالم المجيب والمشرفون. وعند وصول سؤال جديد يُبلَّغ المشرف أيضًا برسالة عبر تيليجرام.',
          'إذا نُشر السؤال مع جوابه فلا يُنشر رقم جوالك ولا عنوانك أبدًا، وإذا طلبت إخفاء اسمك فلا يُنشر اسمك أيضًا.',
        ],
      },
      {
        h: '٧. المساعد الذكي (الدردشة المباشرة)',
        p: [
          'ما تكتبه للمساعد الذكي في الدردشة المباشرة يُرسل إلى خدمة الذكاء الاصطناعي التي اخترناها لكتابة الجواب. ولا تُحفظ هذه المحادثات على خادمنا، لكن قد تحتفظ بها خدمة الذكاء الاصطناعي مدةً وفق سياستها الخاصة. ولا يجيب المساعد إلا عن الأسئلة الإسلامية.',
          'لذلك لا تكتب في الدردشة معلومات شخصية أو سرية، كرقم الجوال أو كلمات المرور أو تفاصيل المرض.',
        ],
      },
      {
        h: '٨. الخدمات التي نستخدمها',
        p: [
          'نستخدم لتشغيل الموقع بعض الخدمات الموثوقة: Google (الدخول بحساب Google)، وتيليجرام (إشعارات المشرف)، وخدمة الذكاء الاصطناعي المذكورة أعلاه. ولا تحصل كل منها إلا على ما تحتاجه من معلومات لأداء مهمتها.',
        ],
      },
      {
        h: '٩. أمن المعلومات',
        p: ['جميع الاتصالات مشفّرة عبر HTTPS، حتى لا يطّلع أحد على المعلومات الخاصة لغيره. ومع ذلك فلا يوجد نظام على الإنترنت آمن مئة في المئة.'],
      },
      {
        h: '١٠. حقوقك',
        p: [
          'إذا أردت معرفة المعلومات التي لدينا عنك، أو تصحيح خطأ فيها، أو حذف حسابك وجميع معلوماته، فتواصل معنا، وسنتخذ الإجراء في مدة معقولة.',
        ],
      },
      {
        h: '١١. تغيير السياسة',
        p: ['قد تُحدَّث هذه السياسة عند الحاجة، وسيُعلن عن أي تغيير كبير في الموقع. وتاريخ آخر تحديث مذكور أعلاه.'],
      },
    ],
    updated: 'آخر تحديث: ٣١ ديسمبر ٢٠٢٦',
    contact: 'للأسئلة أو الطلبات راجع صفحة التواصل',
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
    intro: 'By using the Hujjatul Islam website you agree to follow the terms and policies below. If you do not wish to accept them, please do not use the site.',
    sections: [
      {
        h: '1. Purpose of the site',
        p: [
          'The purpose of this site is to spread pure Islamic knowledge in the light of the Holy Quran and the Holy Sunnah. All articles are for education and general guidance.',
          'No article replaces a personal fatwa. For specific personal matters such as divorce, inheritance, business contracts, medical cases or disputes, consult a qualified scholar directly.',
        ],
      },
      {
        h: '2. AI assistant',
        p: ['The live-chat AI assistant is an automated program, not a mufti or a human. Its answers may contain mistakes, so do not take them as a fatwa. For important matters, send your question through the “Suwal-Jawab” (Q&A) page.'],
      },
      {
        h: '3. Accounts',
        p: [
          'To create an account you must give your correct name and e-mail. You are responsible for keeping your password secret and for everything done from your account.',
          'Creating an account with someone else’s name or identity is prohibited. If the rules are broken, the account may be suspended temporarily or permanently.',
        ],
      },
      {
        h: '4. Comments and code of conduct',
        p: [
          'Keep decency and good manners (adab) in comments. The following are prohibited: abusive or vulgar language; hatred or insults toward any person, scholar or group; sectarian incitement; spreading false or fabricated hadith; advertising, spam or irrelevant links; publishing your own or anyone else’s personal information (mobile number, address).',
          'Comments that break these rules may be deleted without prior notice. Opinions expressed in comments are those of the commenter, not of the site.',
        ],
      },
      {
        h: '5. Sending questions',
        p: [
          'To send a question you must sign in and give correct information. There is no guarantee that every question will be answered, or answered within a set time.',
          'Questions and answers may be published, with any necessary editing, for the benefit of all. Your mobile number and address are never published.',
        ],
      },
      {
        h: '6. Copyright and sharing',
        p: [
          'The original articles, translations and editing on this site belong to Hujjatul Islam. They may be shared for the purpose of da‘wah, non-commercially, without changing the text and with a link to the source.',
          'Copying whole articles and publishing them on another website, in a book or for commercial use is not allowed without permission.',
        ],
      },
      {
        h: '7. Links to other sites',
        p: ['Articles may contain links to other websites. We are not responsible for the content or privacy policies of those sites.'],
      },
      {
        h: '8. Limitation of liability',
        p: ['We do our utmost to keep the articles accurate, yet human error is possible. If you notice a mistake, please let us know; it will be checked and corrected, in sha Allah. The site’s management will not be liable for any loss arising from the use of the information on this site.'],
      },
      {
        h: '9. Changes to the service',
        p: ['We may change, suspend or close any part of the site at any time, and update these terms when needed. If you continue to use the site after an update, you will be considered to have accepted the new terms.'],
      },
      {
        h: '10. Governing law',
        p: ['These terms are governed by the laws in force in Bangladesh.'],
      },
    ],
    updated: 'Last updated: 30 December 2026',
    contact: 'If you have any questions, see the contact page',
  },
  ar: {
    intro: 'باستخدامك موقع حجة الإسلام فإنك توافق على الالتزام بالشروط والسياسات الآتية. فإن لم ترغب في قبولها فنرجو ألا تستخدم الموقع.',
    sections: [
      {
        h: '١. غرض الموقع',
        p: [
          'غرض هذا الموقع نشر العلم الشرعي الصحيح في ضوء القرآن الكريم والسنة النبوية الشريفة. وجميع المقالات للتعليم والإرشاد العام.',
          'لا تغني أي مقالة عن الفتوى الشخصية. ففي المسائل الشخصية المحددة كالطلاق والمواريث والعقود التجارية والحالات الطبية والنزاعات، استشر عالمًا مؤهلًا مباشرة.',
        ],
      },
      {
        h: '٢. المساعد الذكي',
        p: ['المساعد الذكي في الدردشة المباشرة برنامج آلي، وليس مفتيًا ولا إنسانًا. وقد تقع في أجوبته أخطاء، فلا تعدّها فتوى. وفي المسائل المهمة أرسل سؤالك عبر صفحة «السؤال والجواب».'],
      },
      {
        h: '٣. الحساب',
        p: [
          'يجب لإنشاء الحساب تقديم الاسم والبريد الإلكتروني الصحيحين. وأنت المسؤول عن حفظ كلمة المرور سرًّا، وعن كل ما يُفعل من حسابك.',
          'يُمنع إنشاء حساب باسم غيرك أو بهويته. وعند مخالفة القواعد قد يُوقف الحساب مؤقتًا أو نهائيًا.',
        ],
      },
      {
        h: '٤. التعليقات وقواعد السلوك',
        p: [
          'التزم الحشمة والأدب في التعليقات. ويُمنع ما يلي: السب أو الكلام الفاحش؛ والبغض أو الطعن في أي شخص أو عالم أو جماعة؛ والتحريض الطائفي؛ ونشر الأحاديث المكذوبة أو الموضوعة؛ والإعلانات والرسائل المزعجة والروابط غير ذات الصلة؛ ونشر معلوماتك الشخصية أو معلومات غيرك (رقم الجوال أو العنوان).',
          'قد تُحذف التعليقات المخالفة لهذه القواعد دون إشعار مسبق. والآراء الواردة في التعليقات تعبّر عن أصحابها لا عن الموقع.',
        ],
      },
      {
        h: '٥. إرسال الأسئلة',
        p: [
          'يلزم لإرسال سؤال تسجيل الدخول وتقديم معلومات صحيحة. ولا ضمان للإجابة عن كل سؤال، ولا للإجابة في وقت محدد.',
          'قد تُنشر الأسئلة والأجوبة مع ما يلزم من تحرير لينتفع بها الجميع. ولا يُنشر رقم جوالك ولا عنوانك أبدًا.',
        ],
      },
      {
        h: '٦. حقوق النشر والمشاركة',
        p: [
          'حقوق المقالات الأصلية والترجمات والتحرير في هذا الموقع محفوظة لحجة الإسلام. ويجوز نشرها لأغراض الدعوة، بغير قصد تجاري، دون تغيير النص، ومع رابط المصدر.',
          'لا يجوز نسخ المقالات كاملة ونشرها في موقع آخر أو كتاب أو لعمل تجاري دون إذن.',
        ],
      },
      {
        h: '٧. روابط المواقع الأخرى',
        p: ['قد تحتوي المقالات على روابط لمواقع أخرى، ولسنا مسؤولين عن محتوى تلك المواقع ولا عن سياسات الخصوصية فيها.'],
      },
      {
        h: '٨. حدود المسؤولية',
        p: ['نبذل غاية جهدنا لتكون المقالات صحيحة، ومع ذلك قد يقع الخطأ البشري. فإن لاحظت خطأً فأخبرنا، وسيُراجع ويُصحَّح إن شاء الله. ولا تتحمّل إدارة الموقع مسؤولية أي ضرر ينشأ عن استخدام معلومات الموقع.'],
      },
      {
        h: '٩. تغيير الخدمة',
        p: ['يجوز لنا في أي وقت تغيير أي جزء من الموقع أو إيقافه أو إغلاقه، وتحديث هذه الشروط عند الحاجة. وإذا واصلت استخدام الموقع بعد التحديث عُدّ ذلك قبولًا منك للشروط الجديدة.'],
      },
      {
        h: '١٠. القانون المعمول به',
        p: ['تخضع هذه الشروط للقوانين المعمول بها في بنغلاديش.'],
      },
    ],
    updated: 'آخر تحديث: ٣٠ ديسمبر ٢٠٢٦',
    contact: 'إن كان لديك أي سؤال فراجع صفحة التواصل',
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
