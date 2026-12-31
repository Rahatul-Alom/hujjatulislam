export type Language = 'bn' | 'ar' | 'en';

export interface TranslationStrings {
  brandName: string;
  brandTagline: string;
  nav: {
    home: string;
    articles: string;
    categories: string;
    about: string;
    contact: string;
    search: string;
    admin: string;
    login: string;
    register: string;
    profile: string;
    logout: string;
    tools: string;
    prayerTimes: string;
    duas: string;
    tasbih: string;
    asmaulHusna: string;
    zakat: string;
    hijriCalendar: string;
    qa: string;
  };
  home: {
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    readArticle: string;
    featuredArticles: string;
    latestArticles: string;
    popularArticles: string;
    browseCategories: string;
    hadithOfTheDay: string;
    hadithNarrator: string;
    hadithQuote: string;
    hadithRef: string;
    newsletterTitle: string;
    newsletterSubtitle: string;
    newsletterPlaceholder: string;
    subscribeBtn: string;
    subscribeSuccess: string;
    viewAllArticles: string;
  };
  post: {
    publishedOn: string;
    readingTime: string;
    minRead: string;
    views: string;
    likes: string;
    shareArticle: string;
    copyLink: string;
    linkCopied: string;
    commentsTitle: string;
    leaveComment: string;
    commentPlaceholder: string;
    submitComment: string;
    loginToComment: string;
    loginToLike: string;
    commentFailed: string;
    reflections: string;
    relatedArticles: string;
    author: string;
  };
  search: {
    title: string;
    placeholder: string;
    filterCategory: string;
    allCategories: string;
    resultsFound: string;
    noResults: string;
    tryDifferent: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    fullNameLabel: string;
    loginBtn: string;
    registerBtn: string;
    noAccount: string;
    hasAccount: string;
    adminBadge: string;
    userBadge: string;
    profileTitle: string;
    editProfile: string;
    forgotPassword: string;
    resetTitle: string;
    resetSubtitle: string;
    resetSend: string;
    resetSent: string;
    newPasswordTitle: string;
    newPassword: string;
    confirmPassword: string;
    savePassword: string;
    passwordChanged: string;
    passwordTooShort: string;
    passwordMismatch: string;
    backToLogin: string;
    loginRequired: string;
    loginRequiredDesc: string;
    accessRestrictedDesc: string;
    backToSite: string;
  };
  common: {
    loading: string;
    error: string;
    empty: string;
    noPostsInCategory: string;
    noPostsDesc: string;
    allCategoriesBtn: string;
    readMore: string;
    backToHome: string;
    language: string;
  };
  footer: {
    description: string;
    quickLinks: string;
    categories: string;
    legal: string;
    privacyPolicy: string;
    termsOfService: string;
    copyright: string;
  };
}

export const translations: Record<Language, TranslationStrings> = {
  bn: {
    brandName: 'হুজ্জাতুল ইসলাম',
    brandTagline: 'আধুনিক বহুভাষিক ইসলামি জ্ঞান ও প্রকাশনা প্ল্যাটফর্ম',
    nav: {
      home: 'হোম',
      articles: 'প্রবন্ধসমূহ',
      categories: 'বিভাগসমূহ',
      about: 'আমাদের সম্পর্কে',
      contact: 'যোগাযোগ',
      search: 'অনুসন্ধান',
      admin: 'অ্যাডমিন প্যানেল',
      login: 'লগইন',
      register: 'নিবন্ধন',
      profile: 'প্রোফাইল',
      logout: 'লগআউট',
      tools: 'ইসলামিক টুলস',
      prayerTimes: 'নামাজের সময়',
      duas: 'দোয়া ও যিকির',
      tasbih: 'ডিজিটাল তাসবিহ',
      asmaulHusna: 'মহান আল্লাহ পাক উনার ৯৯ নাম মুবারক',
      zakat: 'যাকাত ক্যালকুলেটর',
      hijriCalendar: 'হিজরি ক্যালেন্ডার',
      qa: 'সুওয়াল-জওয়াব',
    },
    home: {
      heroKicker: 'নির্বাচিত গবেষণা ও প্রবন্ধ',
      heroTitle: 'পবিত্র পবিত্র কুরআন শরীফ শরীফ ও পবিত্র সুন্নাহ শরীফ উনাদের আলোকে শুদ্ধ জীবনের সন্ধান',
      heroSubtitle: 'বিশুদ্ধ ইসলামি জ্ঞান, আত্মশুদ্ধি ও দ্বীনি শিক্ষার এক নির্ভরযোগ্য ডিজিটাল মাধ্যম।',
      readArticle: 'সম্পূর্ণ প্রবন্ধ পড়ুন',
      featuredArticles: 'বিশেষ নির্বাচিত প্রবন্ধ',
      latestArticles: 'সর্বশেষ প্রকাশিত',
      popularArticles: 'জনপ্রিয় পঠিত',
      browseCategories: 'বিষয়ভিত্তিক বিভাগসমূহ',
      hadithOfTheDay: 'আজকের হাদীছ শরীফ',
      hadithNarrator: 'হযরত আনাস ইবনে মালিক (রা.) হতে বর্ণিত',
      hadithQuote: '«তোমাদের কেউ ততক্ষণ পর্যন্ত প্রকৃত মুমিন হতে পারবে না, যতক্ষণ না সে তার ভাইয়ের জন্য তাই পছন্দ করবে যা সে নিজের জন্য পছন্দ করে।»',
      hadithRef: 'সহিহ বুখারি ও সহিহ মুসলিম',
      newsletterTitle: 'সাপ্তাহিক ইসলামি ভাবনায় যুক্ত থাকুন',
      newsletterSubtitle: 'নতুন প্রবন্ধ, তাদাব্বুর ও জ্ঞানগর্ভ লেখার সংকলন সরাসরি আপনার ইমেইলে পৌঁছে যাবে।',
      newsletterPlaceholder: 'আপনার ইমেইল ঠিকানা লিখুন',
      subscribeBtn: 'সাবস্ক্রাইব করুন',
      subscribeSuccess: 'জাজাকাল্লাহু খাইরান! আপনার সাবস্ক্রিপশন সম্পন্ন হয়েছে।',
      viewAllArticles: 'সকল প্রবন্ধ দেখুন',
    },
    post: {
      publishedOn: 'প্রকাশিত',
      readingTime: 'পঠনকাল',
      minRead: 'মিনিট পঠন',
      views: 'বার পঠিত',
      likes: 'পছন্দ',
      shareArticle: 'শেয়ার করুন',
      copyLink: 'লিংক কপি করুন',
      linkCopied: 'লিংক কপি করা হয়েছে!',
      commentsTitle: 'মন্তব্যসমূহ',
      leaveComment: 'আপনার সুচিন্তিত মন্তব্য লিখুন',
      commentPlaceholder: 'শালীন ও গঠনমূলক মন্তব্য লিখুন...',
      submitComment: 'মন্তব্য প্রকাশ করুন',
      loginToComment: 'মন্তব্য করতে অনুগ্রহ করে লগইন করুন।',
      loginToLike: 'পছন্দ করতে লগইন করুন',
      commentFailed: 'মন্তব্য প্রকাশ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।',
      reflections: 'টি মন্তব্য',
      relatedArticles: 'সম্পর্কিত অন্যান্য প্রবন্ধ',
      author: 'লেখক',
    },
    search: {
      title: 'ইসলামি জ্ঞানভাণ্ডারে অনুসন্ধান',
      placeholder: 'প্রবন্ধের শিরোনাম, বিষয়বস্তু বা কি-ওয়ার্ড দিয়ে খুঁজুন...',
      filterCategory: 'বিভাগ নির্বাচন করুন',
      allCategories: 'সকল বিভাগ',
      resultsFound: 'টি ফলাফল পাওয়া গেছে',
      noResults: 'কোনো ফলাফল পাওয়া যায়নি',
      tryDifferent: 'অনুগ্রহ করে ভিন্ন কোনো শব্দ বা কি-ওয়ার্ড দিয়ে পুনরায় চেষ্টা করুন।',
    },
    auth: {
      loginTitle: 'অ্যাকাউন্টে প্রবেশ করুন',
      loginSubtitle: 'হুজ্জাতুল ইসলাম প্ল্যাটফর্মে স্বাগতম। আপনার ইমেইল ও পাসওয়ার্ড দিন।',
      registerTitle: 'নতুন অ্যাকাউন্ট তৈরি করুন',
      registerSubtitle: 'নিয়মিত পাঠক হতে ও জ্ঞানচর্চায় যুক্ত হতে নিবন্ধন করুন।',
      emailLabel: 'ইমেইল ঠিকানা',
      passwordLabel: 'পাসওয়ার্ড',
      fullNameLabel: 'আপনার পূর্ণ নাম',
      loginBtn: 'প্রবেশ করুন',
      registerBtn: 'নিবন্ধন সম্পন্ন করুন',
      noAccount: 'অ্যাকাউন্ট নেই? এখানে নিবন্ধন করুন',
      hasAccount: 'ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন',
      adminBadge: 'পরিচালক / অ্যাডমিন',
      userBadge: 'সম্মানিত পাঠক',
      profileTitle: 'ব্যবহারকারী প্রোফাইল',
      editProfile: 'প্রোফাইল সম্পাদনা',
      forgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
      resetTitle: 'পাসওয়ার্ড রিসেট',
      resetSubtitle: 'আপনার নিবন্ধিত ইমেইল দিন, আমরা একটি রিসেট লিংক পাঠাব।',
      resetSend: 'রিসেট লিংক পাঠান',
      resetSent: 'ইমেইলটি নিবন্ধিত থাকলে একটি রিসেট লিংক পাঠানো হয়েছে। ইনবক্স ও স্প্যাম ফোল্ডার দেখুন।',
      newPasswordTitle: 'নতুন পাসওয়ার্ড দিন',
      newPassword: 'নতুন পাসওয়ার্ড',
      confirmPassword: 'আবার লিখুন',
      savePassword: 'পাসওয়ার্ড সংরক্ষণ করুন',
      passwordChanged: 'পাসওয়ার্ড পরিবর্তন হয়েছে।',
      passwordTooShort: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।',
      passwordMismatch: 'দুটি পাসওয়ার্ড মেলেনি।',
      backToLogin: 'লগইনে ফিরুন',
      loginRequired: 'লগইন প্রয়োজন',
      loginRequiredDesc: 'অ্যাডমিন প্যানেলে প্রবেশ করতে আপনার অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন।',
      accessRestrictedDesc: 'আপনার অ্যাকাউন্টটি সাধারণ পাঠক হিসেবে নিবন্ধিত। অ্যাডমিন কনসোলে প্রবেশের জন্য অ্যাডমিনিস্ট্রেটরের অনুমতি প্রয়োজন।',
      backToSite: 'ওয়েবসাইটে ফিরে যান',
    },
    common: {
      loading: 'লোড হচ্ছে...',
      error: 'ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      empty: 'কোনো তথ্য পাওয়া যায়নি।',
      noPostsInCategory: 'এই বিভাগে কোন পোস্ট নেই',
      noPostsDesc: 'এই বিভাগে এখনও কোনো প্রবন্ধ প্রকাশিত হয়নি। ইনশাআল্লাহ শীঘ্রই নতুন প্রবন্ধ যুক্ত করা হবে।',
      allCategoriesBtn: 'সকল বিভাগ দেখুন',
      readMore: 'আরও পড়ুন',
      backToHome: 'হোমে ফিরে যান',
      language: 'ভাষা',
    },
    footer: {
      description: 'হুজ্জাতুল ইসলাম একটি মার্জিত ও প্রামাণ্য ইসলামি প্রকাশনা প্ল্যাটফর্ম। পবিত্র কুরআন শরীফ, হাদীছ শরীফ, সীরাত ও নৈতিক শিক্ষার বিশ্বস্ত মাধ্যম।',
      quickLinks: 'প্রয়োজনীয় লিংক',
      categories: 'প্রধান বিষয়সমূহ',
      legal: 'নীতিমালা',
      privacyPolicy: 'গোপনীয়তা নীতি',
      termsOfService: 'শর্তাবলী ও নীতিমালা',
      copyright: '© ২০২৬ হুজ্জাতুল ইসলাম। সর্বস্বত্ব সংরক্ষিত।',
    },
  },
  ar: {
    brandName: 'حجة الإسلام',
    brandTagline: 'منصة إسلامية معرفية حديثة متعددة اللغات',
    nav: {
      home: 'الرئيسية',
      articles: 'المقالات',
      categories: 'الأقسام',
      about: 'عن المنصة',
      contact: 'اتصل بنا',
      search: 'البحث',
      admin: 'لوحة التحكم',
      login: 'تسجيل الدخول',
      register: 'إنشاء حساب',
      profile: 'الملف الشخصي',
      logout: 'تسجيل الخروج',
      tools: 'أدوات إسلامية',
      prayerTimes: 'مواقيت الصلاة',
      duas: 'الأدعية والأذكار',
      tasbih: 'المسبحة الإلكترونية',
      asmaulHusna: 'أسماء الله الحسنى',
      zakat: 'حاسبة الزكاة',
      hijriCalendar: 'التقويم الهجري',
      qa: 'سؤال وجواب',
    },
    home: {
      heroKicker: 'دراسات مختارة وتدبر',
      heroTitle: 'نحو بصيرة إيمانية في ضوء الكتاب والسنة',
      heroSubtitle: 'منصة رقمية موثوقة تعنى بنشر العلم الشرعي، وتزكية النفوس، وإحياء المعرفة الأصيلة.',
      readArticle: 'اقرأ المقال كاملاً',
      featuredArticles: 'مقالات مختارة',
      latestArticles: 'أحدث المنشورات',
      popularArticles: 'الأكثر قراءة',
      browseCategories: 'الأقسام المعرفية',
      hadithOfTheDay: 'حديث اليوم',
      hadithNarrator: 'عن أنس بن مالك رضي الله عنه',
      hadithQuote: '«لا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ»',
      hadithRef: 'متفق عليه (صحيح البخاري ومسلم)',
      newsletterTitle: 'اشترك في النشرة المعرفية الأسبوعية',
      newsletterSubtitle: 'تصلك أحدث المقالات والبحوث وتأملات القرآن مباشرة إلى بريدك الإلكتروني.',
      newsletterPlaceholder: 'أدخل بريدك الإلكتروني',
      subscribeBtn: 'اشترك الآن',
      subscribeSuccess: 'جزاكم الله خيراً! تم الاشتراك بنجاح.',
      viewAllArticles: 'تصفح جميع المقالات',
    },
    post: {
      publishedOn: 'تاريخ النشر',
      readingTime: 'مدة القراءة',
      minRead: 'دقائق للقراءة',
      views: 'مشاهدة',
      likes: 'إعجاب',
      shareArticle: 'مشاركة المقال',
      copyLink: 'نسخ الرابط',
      linkCopied: 'تم نسخ الرابط بنجاح!',
      commentsTitle: 'التعليقات',
      leaveComment: 'أضف تعليقاً هادفاً',
      commentPlaceholder: 'اكتب تعليقك بأدب وموضوعية...',
      submitComment: 'إرسال التعليق',
      loginToComment: 'يرجى تسجيل الدخول لتتمكن من إضافة تعليق.',
      loginToLike: 'سجّل الدخول للإعجاب',
      commentFailed: 'تعذّر نشر التعليق. حاول مرة أخرى بعد قليل.',
      reflections: 'تعليقات',
      relatedArticles: 'مقالات ذات صلة',
      author: 'الكاتب',
    },
    search: {
      title: 'البحث في الموسوعة المعرفية',
      placeholder: 'ابحث عن عنوان، أو موضوع، أو كلمة مفتاحية...',
      filterCategory: 'اختر القسم',
      allCategories: 'جميع الأقسام',
      resultsFound: 'نتيجة بحث',
      noResults: 'لم يتم العثور على نتائج',
      tryDifferent: 'يرجى تجربة كلمات بحث أخرى أو تغيير خيارات التصفية.',
    },
    auth: {
      loginTitle: 'تسجيل الدخول إلى حسابك',
      loginSubtitle: 'أهلاً بكم في منصة حجة الإسلام. أدخل بريدك الإلكتروني وكلمة المرور.',
      registerTitle: 'إنشاء حساب جديد',
      registerSubtitle: 'انضم إلى مجتمع قرّاء حجة الإسلام لمتابعة أحدث الإصدارات والمشاركة.',
      emailLabel: 'البريد الإلكتروني',
      passwordLabel: 'كلمة المرور',
      fullNameLabel: 'الاسم الكامل',
      loginBtn: 'دخول',
      registerBtn: 'إنشاء الحساب',
      noAccount: 'ليس لديك حساب؟ سجّل الآن',
      hasAccount: 'لديك حساب بالفعل؟ سجّل دخولك',
      adminBadge: 'إدارة المنصة',
      userBadge: 'قارئ كريم',
      profileTitle: 'الملف الشخصي',
      editProfile: 'تعديل البيانات',
      forgotPassword: 'نسيت كلمة المرور؟',
      resetTitle: 'إعادة تعيين كلمة المرور',
      resetSubtitle: 'أدخل بريدك الإلكتروني المسجّل وسنرسل إليك رابط إعادة التعيين.',
      resetSend: 'إرسال الرابط',
      resetSent: 'إن كان البريد مسجّلًا فقد أُرسل رابط إعادة التعيين. تحقّق من الوارد ومجلد الرسائل غير المرغوب فيها.',
      newPasswordTitle: 'اختر كلمة مرور جديدة',
      newPassword: 'كلمة المرور الجديدة',
      confirmPassword: 'أعد كتابتها',
      savePassword: 'حفظ كلمة المرور',
      passwordChanged: 'تم تغيير كلمة المرور.',
      passwordTooShort: 'يجب ألا تقل كلمة المرور عن ٨ أحرف.',
      passwordMismatch: 'كلمتا المرور غير متطابقتين.',
      backToLogin: 'العودة لتسجيل الدخول',
      loginRequired: 'تسجيل الدخول مطلوب',
      loginRequiredDesc: 'سجّل الدخول بحساب المسؤول للوصول إلى لوحة التحكم.',
      accessRestrictedDesc: 'حسابك مسجّل كقارئ. يتطلب الدخول إلى لوحة التحكم صلاحية المسؤول.',
      backToSite: 'العودة إلى الموقع',
    },
    common: {
      loading: 'جاري التحميل...',
      error: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
      empty: 'لا توجد بيانات متاحة حالياً.',
      noPostsInCategory: 'لا توجد مقالات في هذا القسم',
      noPostsDesc: 'لم يتم نشر أي مقالات في هذا القسم حتى الآن. يرجى تصفح الأقسام الأخرى أو العودة لاحقاً.',
      allCategoriesBtn: 'عرض جميع الأقسام',
      readMore: 'متابعة القراءة',
      backToHome: 'العودة للرئيسية',
      language: 'اللغة',
    },
    footer: {
      description: 'منصة حجة الإسلام لنشر العلم الشرعي النافع والفكر الإسلامي الرصين، معتمدة على هدي الكتاب والسنة.',
      quickLinks: 'روابط هامة',
      categories: 'الأقسام الرئيسية',
      legal: 'السياسات',
      privacyPolicy: 'سياسة الخصوصية',
      termsOfService: 'الشروط والأحكام',
      copyright: '© ٢٠٢٦ منصة حجة الإسلام. جميع الحقوق محفوظة.',
    },
  },
  en: {
    brandName: 'Hujjatul Islam',
    brandTagline: 'Modern Multilingual Islamic Knowledge & Publication Platform',
    nav: {
      home: 'Home',
      articles: 'Articles',
      categories: 'Categories',
      about: 'About',
      contact: 'Contact',
      search: 'Search',
      admin: 'Admin Console',
      login: 'Sign In',
      register: 'Sign Up',
      profile: 'Profile',
      logout: 'Sign Out',
      tools: 'Islamic Tools',
      prayerTimes: 'Prayer Times',
      duas: 'Duas & Adhkar',
      tasbih: 'Digital Tasbih',
      asmaulHusna: '99 Names of Allah',
      zakat: 'Zakat Calculator',
      hijriCalendar: 'Hijri Calendar',
      qa: 'Q&A',
    },
    home: {
      heroKicker: 'Curated Scholarship & Exegesis',
      heroTitle: 'Seeking Spiritual Clarity in Light of the Quran & Sunnah',
      heroSubtitle: 'An authentic digital publication dedicated to sacred Islamic knowledge, spiritual refinement, and intellectual clarity.',
      readArticle: 'Read Full Essay',
      featuredArticles: 'Featured Essays',
      latestArticles: 'Latest Publications',
      popularArticles: 'Most Read',
      browseCategories: 'Curated Categories',
      hadithOfTheDay: 'Hadis of the Day',
      hadithNarrator: 'Narrated by Anas ibn Malik (may Allah be pleased with him)',
      hadithQuote: '«None of you truly believes until he loves for his brother what he loves for himself.»',
      hadithRef: 'Sahih al-Bukhari & Sahih Muslim',
      newsletterTitle: 'Subscribe to Weekly Reflections',
      newsletterSubtitle: 'Receive scholarly essays, Quranic tadabbur, and authentic spiritual insights directly to your inbox.',
      newsletterPlaceholder: 'Enter your email address',
      subscribeBtn: 'Subscribe',
      subscribeSuccess: 'Jazakallahu Khayran! You have successfully subscribed.',
      viewAllArticles: 'View All Publications',
    },
    post: {
      publishedOn: 'Published',
      readingTime: 'Reading Time',
      minRead: 'min read',
      views: 'views',
      likes: 'likes',
      shareArticle: 'Share Article',
      copyLink: 'Copy Link',
      linkCopied: 'Link copied to clipboard!',
      commentsTitle: 'Reader Comments',
      leaveComment: 'Leave a Thoughtful Reflection',
      commentPlaceholder: 'Write a respectful, constructive comment...',
      submitComment: 'Post Comment',
      loginToComment: 'Please sign in to participate in the discussion.',
      loginToLike: 'Sign in to like',
      commentFailed: 'Your comment could not be posted. Please try again in a moment.',
      reflections: 'comments',
      relatedArticles: 'Related Publications',
      author: 'Author',
    },
    search: {
      title: 'Search Sacred Knowledge',
      placeholder: 'Search by article title, content, or Islamic topic...',
      filterCategory: 'Select Category',
      allCategories: 'All Categories',
      resultsFound: 'results found',
      noResults: 'No publications matched your search',
      tryDifferent: 'Please try different keywords or reset your category filter.',
    },
    auth: {
      loginTitle: 'Sign In to Your Account',
      loginSubtitle: 'Welcome to Hujjatul Islam. Enter your credentials to continue.',
      registerTitle: 'Create an Account',
      registerSubtitle: 'Join our readership community to bookmark articles and engage in discussions.',
      emailLabel: 'Email Address',
      passwordLabel: 'Password',
      fullNameLabel: 'Full Name',
      loginBtn: 'Sign In',
      registerBtn: 'Create Account',
      noAccount: "Don't have an account? Sign up",
      hasAccount: 'Already have an account? Sign in',
      adminBadge: 'Platform Administrator',
      userBadge: 'Reader',
      profileTitle: 'User Profile',
      editProfile: 'Edit Profile',
      forgotPassword: 'Forgot your password?',
      resetTitle: 'Reset password',
      resetSubtitle: "Enter your registered e-mail and we'll send you a reset link.",
      resetSend: 'Send reset link',
      resetSent: 'If that e-mail is registered, a reset link is on its way. Check your inbox and spam folder.',
      newPasswordTitle: 'Choose a new password',
      newPassword: 'New password',
      confirmPassword: 'Type it again',
      savePassword: 'Save password',
      passwordChanged: 'Your password has been changed.',
      passwordTooShort: 'The password must be at least 8 characters.',
      passwordMismatch: 'The two passwords do not match.',
      backToLogin: 'Back to sign in',
      loginRequired: 'Sign-in required',
      loginRequiredDesc: 'Sign in with an administrator account to open the admin console.',
      accessRestrictedDesc: 'Your account is registered as a reader. The admin console needs administrator permission.',
      backToSite: 'Back to the website',
    },
    common: {
      loading: 'Loading...',
      error: 'An error occurred. Please try again.',
      empty: 'No content available.',
      noPostsInCategory: 'No posts in this category',
      noPostsDesc: 'There are currently no published articles in this category. Please check back later or explore other categories.',
      allCategoriesBtn: 'Browse All Categories',
      readMore: 'Continue Reading',
      backToHome: 'Back to Home',
      language: 'Language',
    },
    footer: {
      description: 'Hujjatul Islam is a modern Islamic publishing platform dedicated to verified scholarship, Prophetic ethics, and timeless wisdom.',
      quickLinks: 'Quick Links',
      categories: 'Main Disciplines',
      legal: 'Governance',
      privacyPolicy: 'Privacy Policy',
      termsOfService: 'Terms of Service',
      copyright: '© 2026 Hujjatul Islam. All rights reserved.',
    },
  },
};
