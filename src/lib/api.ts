import { supabase, isSupabaseConfigured, isDemoMode } from './supabase';
import {
  BUILTIN_HADIS,
  HADITH_TODAY_KEY,
  hasHadisContent,
  normalizeHadis,
  normalizeHadisToday,
  type HadisItem,
  type HadisToday,
} from './hadisLibrary';
import { pctChange } from './analytics';
import { autoSlugBase, pickUniqueSlug, randomSuffix } from './slug';
import { Post, Category, Comment, SupportedLanguage, PublicQuestion, QuestionRow, QuestionStatus } from '../types/database';

// Fallback seed data matching /supabase/seed.sql for preview resilience
const FALLBACK_CATEGORIES: Category[] = [
  {
    id: '11111111-1111-1111-1111-111111110001',
    slug: 'quran-reflection',
    image_url: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=800&auto=format&fit=crop&q=80',
    sort_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    translations: {
      bn: { id: 'c1', category_id: '11111111-1111-1111-1111-111111110001', language_code: 'bn', name: 'কুরআনের তাদাব্বুর', description: 'কুরআন মাজীদের আয়াতের গভীর অনুধাবন ও তাফসীরভিত্তিক আলোচনা', created_at: '' },
      ar: { id: 'c2', category_id: '11111111-1111-1111-1111-111111110001', language_code: 'ar', name: 'تدبر القرآن الكريم', description: 'تأملات إيمانية وتفسيرية لآيات الذكر الحكيم', created_at: '' },
      en: { id: 'c3', category_id: '11111111-1111-1111-1111-111111110001', language_code: 'en', name: 'Quranic Reflections', description: 'Contemplation and deep exegetical insights into the Holy Quran', created_at: '' },
    },
  },
  {
    id: '11111111-1111-1111-1111-111111110002',
    slug: 'hadith-sciences',
    image_url: 'https://images.unsplash.com/photo-1585036156171-384164a8c675?w=800&auto=format&fit=crop&q=80',
    sort_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    translations: {
      bn: { id: 'c4', category_id: '11111111-1111-1111-1111-111111110002', language_code: 'bn', name: 'হাদীছ শরীফ ও সুন্নাহ', description: 'সহিহ হাদীছ শরীফের আলোকে প্রাত্যহিক জীবনের দিকনির্দেশনা', created_at: '' },
      ar: { id: 'c5', category_id: '11111111-1111-1111-1111-111111110002', language_code: 'ar', name: 'الحديث والسنة', description: 'هدى النبي ﷺ وأحاديثه الصحيحة في شؤون الحياة', created_at: '' },
      en: { id: 'c6', category_id: '11111111-1111-1111-1111-111111110002', language_code: 'en', name: 'Hadis & Sunnah', description: 'Prophetic traditions and authentic guidance for contemporary life', created_at: '' },
    },
  },
  {
    id: '11111111-1111-1111-1111-111111110003',
    slug: 'seerah-history',
    image_url: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&auto=format&fit=crop&q=80',
    sort_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    translations: {
      bn: { id: 'c7', category_id: '11111111-1111-1111-1111-111111110003', language_code: 'bn', name: 'সীরাত ও ইতিহাস', description: 'রাসূলুল্লাহ ﷺ এর জীবনী এবং ইসলামের গৌরবময় ইতিহাস', created_at: '' },
      ar: { id: 'c8', category_id: '11111111-1111-1111-1111-111111110003', language_code: 'ar', name: 'السيرة والتاريخ', description: 'معالم السيرة النبوية العطرة ومحطات التاريخ الإسلامي', created_at: '' },
      en: { id: 'c9', category_id: '11111111-1111-1111-1111-111111110003', language_code: 'en', name: 'Seerah & History', description: 'The biography of Prophet Muhammad ﷺ and Islamic heritage', created_at: '' },
    },
  },
  {
    id: '11111111-1111-1111-1111-111111110004',
    slug: 'islamic-ethics',
    image_url: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=800&auto=format&fit=crop&q=80',
    sort_order: 4,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    translations: {
      bn: { id: 'c10', category_id: '11111111-1111-1111-1111-111111110004', language_code: 'bn', name: 'ইসলামি শিষ্টাচার ও আখলাক', description: 'চরিত্র গঠন ও আত্মশুদ্ধির মূলনীতিসমূহ', created_at: '' },
      ar: { id: 'c11', category_id: '11111111-1111-1111-1111-111111110004', language_code: 'ar', name: 'الأخلاق والتزكية', description: 'منهج تزكية النفس وبناء السلوك الإسلامي القويم', created_at: '' },
      en: { id: 'c12', category_id: '11111111-1111-1111-1111-111111110004', language_code: 'en', name: 'Ethics & Purification', description: 'Spiritual purification (Tazkiyah) and noble Islamic character', created_at: '' },
    },
  },
  {
    id: '11111111-1111-1111-1111-111111110005',
    slug: 'dua-dhikr',
    image_url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&auto=format&fit=crop&q=80',
    sort_order: 5,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    translations: {
      bn: { id: 'c13', category_id: '11111111-1111-1111-1111-111111110005', language_code: 'bn', name: 'দোয়া ও জিকির', description: 'কুরআন ও হাদীছ শরীফে বর্ণিত মাছুরা দোয়াসমূহ ও জিকিরের ফজিলত', created_at: '' },
      ar: { id: 'c14', category_id: '11111111-1111-1111-1111-111111110005', language_code: 'ar', name: 'الأدعية والأذكار', description: 'أذكار اليوم والليلة والأدعية المأثورة الجامعة', created_at: '' },
      en: { id: 'c15', category_id: '11111111-1111-1111-1111-111111110005', language_code: 'en', name: 'Dua & Dhikr', description: 'Authentic supplications and the spiritual power of remembrance', created_at: '' },
    },
  },
];

const FALLBACK_POSTS: Post[] = [
  {
    id: '33333333-3333-3333-3333-333333330001',
    slug: 'tadabbur-surah-al-inshirah',
    public_id: 483920174652,
    category_id: '11111111-1111-1111-1111-111111110001',
    author_id: '00000000-0000-0000-0000-000000000001',
    featured_image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80',
    status: 'published',
    is_featured: true,
    view_count: 1420,
    like_count: 184,
    published_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    author: {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@albayan.org',
      full_name: 'মাওলানা ড. আহমদ হাসান / Dr. Ahmad Hassan',
      avatar_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=200&auto=format&fit=crop&q=80',
      role: 'admin',
      bio: 'Researcher in Islamic Studies, Hadis Sciences, and Comparative Jurisprudence.',
      created_at: '',
      updated_at: '',
    },
    translations: {
      bn: {
        id: 'pt1',
        post_id: '33333333-3333-3333-3333-333333330001',
        language_code: 'bn',
        title: 'সূরা আল-ইনশিরাহ এর তাদাব্বুর: কষ্টের পরেই স্বস্তি ও প্রশস্ততা',
        excerpt: 'জীবনের কঠিনতম মুহূর্তে আল্লাহ তাআলার দেয়া সান্ত্বনা এবং অন্তরের ভার লাঘবের চিরন্তন স্বর্গীয় বার্তা।',
        content: `সূরা আল-ইনশিরাহ পবিত্র কুরআনের এমন এক অনন্য সূরা, যা যেকোনো মুমিনের বেদনাহত অন্তরে অফুরন্ত আশার আলো সঞ্চার করে। আল্লাহ সুবহানাহু ওয়া তাআলা বলেন:

> **فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا**  
> *"অতএব কষ্টের সাথেই তো রয়েছে স্বস্তি। নিশ্চয় কষ্টের সাথেই রয়েছে স্বস্তি।"* (সূরা আল-ইনশিরাহ: ৫-৬)

### ১. বক্ষ প্রশস্তকরণ ও অন্তরের প্রশান্তি
আল্লাহ তাআলা তাঁর হাবীব ﷺ কে উদ্দেশ্য করে প্রশ্ন করেন, "আমরা কি আপনার বক্ষকে প্রশস্ত করে দেইনি?" এই প্রশস্ততা ছিল ওহীর আলো, হিকমত এবং সবরের এক মহাসমুদ্র। অনুরূপভাবে, যে ব্যক্তি কুরআনের সংস্পর্শে আসে, তার অন্তরও সংকীর্ণতা থেকে মুক্তি পেয়ে এক অপার্থিব প্রশান্তিতে ভরে ওঠে।

### ২. একটি কষ্টের বিপরীতে দুটি স্বস্তি
আরবি ব্যাকরণের একটি গভীর রহস্য হলো, আয়াতে "আল-উসর" (কষ্ট) শব্দটি নির্দিষ্ট (মারিফাহ) হিসেবে এসেছে, কিন্তু "ইউসর" (স্বস্তি) শব্দটি অনির্দিষ্ট (নাকিরাহ) হিসেবে এসেছে। বিজ্ঞ সাহাবীগণ বলেছেন, "একটি নির্দিষ্ট কষ্ট কখনোই দুটি অনির্দিষ্ট স্বস্তিকে পরাজিত করতে পারে না।" অর্থাৎ আপনি যে পরীক্ষার মুখোমুখি হন, তার সঙ্গে আল্লাহর পক্ষ থেকে বহুমাত্রিক কল্যাণ ও মুক্তির পথ খুলে দেওয়া হয়।

### ৩. অবসর পেলেই আল্লাহর অভিমুখী হওয়া
সূরার শেষাংশে আল্লাহ নির্দেশ দিয়েছেন, যখনই দুনিয়াবী বা দ্বীনি দায়িত্ব থেকে অবকাশ পাওয়া যায়, তখনই যেন ইবাদতে শ্রম দেওয়া হয় এবং একমাত্র রবের প্রতি মনোনিবেশ করা হয়।`,
        meta_title: 'সূরা আল-ইনশিরাহ এর তাদাব্বুর - হুজ্জাতুল ইসলাম',
        meta_description: 'সূরা ইনশিরাহ এর গভীর তাদাব্বুর এবং কষ্টের পর স্বস্তির কোরআনিক বার্তা।',
        reading_time_min: 5,
        created_at: '',
        updated_at: '',
      },
      ar: {
        id: 'pt2',
        post_id: '33333333-3333-3333-3333-333333330001',
        language_code: 'ar',
        title: 'تدبر سورة الشرح: معالم الفرج وتيسير العسر',
        excerpt: 'إشراقات إيمانية وتأملات بيانية في بشارات سورة الشرح لرفع الهموم وطمأنينة القلوب.',
        content: `سورة الشرح هي بلسم القلوب المحزونة، ونور الأرواح الحائرة. نزلت على قلب النبي ﷺ تثبيتاً لفؤاده وتذكيراً بنعم ربه العظمى.

قال الله تعالى:
> **فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا** (الشرح: ٥-٦)

### أولاً: شرح الصدر وعطاء الربوبية
ابتدأت السورة باستفهام تقريري مفعم بالمودة: ﴿أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ﴾. فشرح الصدر هو منحة إلهية تقتضي الرضا بقضاء الله، والاتساع لحمل أمانة الرسالة. وكلما اقترب العبد من كتاب ربه، نال من هذا الشرح نصيباً يملأ قلبه سكينة ووقاراً.

### ثانياً: دلالة التعريف والتنكير
من لطائف لغة التنزيل أن "العسر" جاء معرّفاً بأل العهدية، بينما جاء "اليسر" منكّراً. وكما قال ابن عباس رضي الله عنهما: "لن يغلب عسرٌ يسرين". فالعسر واحد ومحدود، واليسر متعدد ومنبثق من ألطاف الله التي لا تحصى.

### ثالثاً: النصب للعبادة والرغبة إلى الله
يختتم الحق سبحانه السورة بالتوجيه الرباني: ﴿فَإِذَا فَرَغْتَ فَانصَبْ * وَإِلَىٰ رَبِّكَ فَارْغَب﴾، إيذاناً بأن الراحة الحقيقية للعبد إنما هي في مناجاة خالقه والانقطاع إلى رحمته.`,
        meta_title: 'تدبر سورة الشرح - حجة الإسلام',
        meta_description: 'تأملات بيانية وإيمانية في سورة الشرح وبشارات تيسير العسر.',
        reading_time_min: 6,
        created_at: '',
        updated_at: '',
      },
      en: {
        id: 'pt3',
        post_id: '33333333-3333-3333-3333-333333330001',
        language_code: 'en',
        title: 'Contemplating Surah Ash-Sharh: Relief and Solace After Hardship',
        excerpt: 'Divine comfort for the weary heart and the timeless promise of dual ease accompanying every trial.',
        content: `Surah Ash-Sharh (The Expansion of the Breast) stands as one of the most comforting chapters in the Holy Quran. Revealed during a period of intense pressure in Makkah, it reaffirmed the Prophet Muhammad ﷺ of Allah's boundless mercy and future relief.

Allah, the Exalted, proclaims:
> *"For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease."* (Surah Ash-Sharh: 5-6)

### 1. The Expansion of the Chest
The chapter opens with an affectionate rhetorical reminder: *"Did We not expand for you your breast?"* This expansion reflects inner serenity, spiritual fortitude, and clarity of divine purpose. Whenever an individual anchors their soul in Quranic contemplation, their chest expands with contentment.

### 2. The Linguistic Miracle: One Hardship, Two Eases
In classical Arabic rhetoric, the word for hardship (*al-usr*) appears in the definite form, while the word for ease (*yusr*) appears indefinite. Early scholars remarked that "a single hardship can never overpower two eases." The trial is finite and bounded, whereas the unfolding pathways of divine mercy are limitless.

### 3. Turning Wholly to the Creator
The Surah culminates with practical spiritual counsel: *"So when you have finished [your duties], stand up [for worship], and to your Lord direct your longing."* Spiritual tranquility is achieved through deliberate devotion and utter reliance on Allah.`,
        meta_title: 'Contemplating Surah Ash-Sharh - Hujjatul Islam',
        meta_description: 'Deep exegetical reflection on Surah Ash-Sharh and Allah\'s promise of relief.',
        reading_time_min: 5,
        created_at: '',
        updated_at: '',
      },
    },
  },
  {
    id: '33333333-3333-3333-3333-333333330002',
    slug: 'prophetic-mercy-and-forgiveness',
    public_id: 593021846213,
    category_id: '11111111-1111-1111-1111-111111110003',
    author_id: '00000000-0000-0000-0000-000000000001',
    featured_image: 'https://images.unsplash.com/photo-1590076215667-873d489587f7?w=1200&auto=format&fit=crop&q=80',
    status: 'published',
    is_featured: false,
    view_count: 980,
    like_count: 142,
    published_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    author: {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@albayan.org',
      full_name: 'মাওলানা ড. আহমদ হাসান / Dr. Ahmad Hassan',
      avatar_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=200&auto=format&fit=crop&q=80',
      role: 'admin',
      bio: 'Researcher in Islamic Studies, Hadis Sciences, and Comparative Jurisprudence.',
      created_at: '',
      updated_at: '',
    },
    translations: {
      bn: {
        id: 'pt4',
        post_id: '33333333-3333-3333-3333-333333330002',
        language_code: 'bn',
        title: 'রাসূলুল্লাহ ﷺ এর ক্ষমা ও উদারতা: বিশ্ব মানবতার জন্য অনুপম আদর্শ',
        excerpt: 'তায়েফের রক্তঝরা প্রান্তর থেকে মক্কা বিজয়—নবীজি ﷺ কীভাবে ক্ষমার মাধ্যমে মানবজাতিকে ভালোবাসার চাদরে জড়িয়েছিলেন।',
        content: `রাসূলুল্লাহ ﷺ এর সমগ্র জীবন ছিল করুণা ও ক্ষমার এক প্রস্ফুটিত পুষ্পকানন। আল্লাহ তাআলা পবিত্র কুরআনে ঘোষণা করেছেন:
> *"আমি আপনাকে সমগ্র বিশ্বজগতের জন্য রহমত রূপেই প্রেরণ করেছি।"* (সূরা আল-আম্বিয়া: ১০৭)

মক্কা বিজয়ের ঐতিহাসিক দিনে যখন চরম অত্যাচারী কুরাইশ নেতারা ভয়ে কাঁপছিল, তখন তিনি তাদের দিকে তাকিয়ে জিজ্ঞেস করলেন, "আজ তোমাদের ব্যাপারে আমি কেমন আচরণ করব বলে তোমরা ধারণা কর?" তারা বলেছিল, "আপনি সম্মানিত ভাই এবং সম্মানিত ভাইয়ের সন্তান।" তখন বিশ্বনবী ﷺ যে ঘোষণা দিলেন, তা চিরকালের জন্য ক্ষমার সর্বোচ্চ মানদণ্ড হয়ে রইল:
> **"আজ তোমাদের বিরুদ্ধে আমার কোনো অভিযোগ নেই। যাও, তোমরা সবাই মুক্ত!"**

এই মহান আদর্শই মানবজাতির হৃদয়কে ইসলামের আলোকিত পতাকাতলে একত্রিত করেছিল।`,
        meta_title: 'রাসূলুল্লাহ ﷺ এর ক্ষমা ও উদারতা - হুজ্জাতুল ইসলাম',
        meta_description: 'রাসূলুল্লাহ ﷺ এর ক্ষমার ঐতিহাসিক ঘটনা ও মানবতার আদর্শ।',
        reading_time_min: 4,
        created_at: '',
        updated_at: '',
      },
      ar: {
        id: 'pt5',
        post_id: '33333333-3333-3333-3333-333333330002',
        language_code: 'ar',
        title: 'عفو النبي ﷺ ورحمته المهداة: منبع الأخلاق الفاضلة',
        excerpt: 'من بطاح مكة إلى حصار الطائف؛ كيف رسم النبي ﷺ أعظم لوحة في تاريخ الإنسانية للصفح والعفو عند المقدرة.',
        content: `لقد تجلت عظمة النبي ﷺ في خلقه الرفيع الذي بلغ كمال الإنسانية، حتى وصفه ربه بقوله: ﴿وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ﴾.

وفي يوم فتح مكة، وقف أمام أولئك الذين أخرجوه وآذوه وقتلوا أصحابه، فسألهم: «ما ترون أني فاعل بكم؟» قالوا: خيراً، أخ كريم وابن أخ كريم. فقال كلمته الخالدة:
> **«لا تَثْرِيبَ عَلَيْكُمُ الْيَوْمَ، اذْهَبُوا فَأَنْتُمُ الطُّلَقَاءُ»**

بهذه الرحمة والمسامحة استقرت مبادئ العدالة الإلهية في قلوب الناس وفُتحت آفاق القلوب قبل الحصون.`,
        meta_title: 'عفو النبي ﷺ ورحمته المهداة - حجة الإسلام',
        meta_description: 'دراسة نبوية في أخلاق الرحمة والعفو عند رسول الله ﷺ.',
        reading_time_min: 5,
        created_at: '',
        updated_at: '',
      },
      en: {
        id: 'pt6',
        post_id: '33333333-3333-3333-3333-333333330002',
        language_code: 'en',
        title: 'The Prophetic Grace and Forgiveness: A Beacon for All Humanity',
        excerpt: 'From the hardships of Ta\'if to the Conquest of Makkah—how Prophet Muhammad ﷺ redefined mercy and restorative justice.',
        content: `The character of the Prophet Muhammad ﷺ was an authentic living manifestation of the Quran. Allah describes him:
> *"And We have not sent you, [O Muhammad], except as a mercy to the worlds."* (Surah Al-Anbiya: 107)

On the momentous day of the Conquest of Makkah, having achieved absolute victory over those who had persecuted and boycotted him for decades, he turned to the Quraish assembly and asked: "What do you think I am about to do with you?" They responded, "You are a noble brother, the son of a noble brother."

He declared with sublime humility:
> **"No blame will there be upon you today. Go, for you are completely free!"**

This moral magnanimity remains an enduring model of true strength rooted in divine mercy.`,
        meta_title: 'The Prophetic Grace and Forgiveness - Hujjatul Islam',
        meta_description: 'An editorial essay on the exemplary forgiveness of Prophet Muhammad ﷺ.',
        reading_time_min: 4,
        created_at: '',
        updated_at: '',
      },
    },
  },
  {
    id: '33333333-3333-3333-3333-333333330003',
    slug: 'spiritual-power-of-daily-dua',
    public_id: 712304958163,
    category_id: '11111111-1111-1111-1111-111111110005',
    author_id: '00000000-0000-0000-0000-000000000001',
    featured_image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200&auto=format&fit=crop&q=80',
    status: 'published',
    is_featured: false,
    view_count: 650,
    like_count: 98,
    published_at: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    translations: {
      bn: {
        id: 'pt7',
        post_id: '33333333-3333-3333-3333-333333330003',
        language_code: 'bn',
        title: 'দৈনন্দিন জীবনে দুআ ও জিকিরের বরকত: হৃদয়ের নিরাপত্তা',
        excerpt: 'সকাল-সন্ধ্যার মাসনুন জিকির কীভাবে মানুষকে মানসিক অস্থিরতা ও অনিষ্ট থেকে রক্ষা করে।',
        content: `দুআ হলো ইবাদতের মূল নির্যাস। রাসূলুল্লাহ ﷺ ইরশাদ করেছেন:
> **"الدُّعَاءُ هُوَ الْعِبَادَةُ"**
> *"দুআই হলো মূল ইবাদত।"* (সুনানে তিরমিজি)

আল্লাহর স্মরণ বান্দার অন্তরে এক অলৌকিক প্রাচীর তৈরি করে, যা কোনো পার্থিব দুশ্চিন্তা বা শয়তানের কুমন্ত্রণা ভেদ করতে পারে না।`,
        meta_title: 'দৈনন্দিন জীবনে দুআ ও জিকিরের বরকত - হুজ্জাতুল ইসলাম',
        meta_description: 'সকাল-সন্ধ্যার জিকির ও দুআর গুরুত্ব।',
        reading_time_min: 3,
        created_at: '',
        updated_at: '',
      },
      ar: {
        id: 'pt8',
        post_id: '33333333-3333-3333-3333-333333330003',
        language_code: 'ar',
        title: 'بركات الدعاء والذكر في الحياة اليومية: حصن المؤمن',
        excerpt: 'كيف يحفظ ذكر الله القلب من وساوس القلق واضطرابات الحياة المعاصرة.',
        content: `الدعاء هو جوهر العبودية ومظهر الافتقار إلى الله تعالى. قال رسول الله ﷺ:
> **«الدُّعَاءُ هُوَ الْعِبَادَةُ»**

إن مداومة العبد على أذكار الصباح والمساء تنشئ في روحه حصناً منيعاً ضد تقلبات الزمان.`,
        meta_title: 'بركات الدعاء والذكر - حجة الإسلام',
        meta_description: 'أهمية أذكار اليوم والليلة في طمأنينة النفس.',
        reading_time_min: 3,
        created_at: '',
        updated_at: '',
      },
      en: {
        id: 'pt9',
        post_id: '33333333-3333-3333-3333-333333330003',
        language_code: 'en',
        title: 'The Spiritual Power of Daily Dua: Fortress of the Believer',
        excerpt: 'How morning and evening supplications protect the heart against contemporary anxiety.',
        content: `Supplication (Dua) is the very essence of devotion. Prophet Muhammad ﷺ taught:
> *"Supplication is the worship itself."* (Sunan at-Tirmidhi)

Continuous remembrance of Allah constructs a spiritual fortress, safeguarding the mind from restlessness and anchoring the heart in divine serenity.`,
        meta_title: 'The Spiritual Power of Daily Dua - Hujjatul Islam',
        meta_description: 'Insights into the spiritual shelter provided by daily prophetic remembrance.',
        reading_time_min: 3,
        created_at: '',
        updated_at: '',
      },
    },
  },
];

const FALLBACK_COMMENTS: Comment[] = [
  {
    id: 'cm1',
    post_id: '33333333-3333-3333-3333-333333330001',
    user_id: 'u1',
    content: 'মাশাআল্লাহ, সূরা ইনশিরাহ এর এই আলোচনা অন্তরে গভীর প্রশান্তি এনে দিয়েছে। জাজাকাল্লাহু খাইরান।',
    status: 'approved',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    user: {
      id: 'u1',
      email: 'reader@example.com',
      full_name: 'আব্দুল করিম / Abdul Karim',
      avatar_url: null,
      role: 'user',
      bio: null,
      created_at: '',
      updated_at: '',
    },
  },
  {
    id: 'cm2',
    post_id: '33333333-3333-3333-3333-333333330001',
    user_id: 'u2',
    content: 'A profoundly inspiring reflection on the duality of ease accompanying trial. May Allah bless the authors.',
    status: 'approved',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    user: {
      id: 'u2',
      email: 'tariq@example.com',
      full_name: 'Tariq Al-Mansoor',
      avatar_url: null,
      role: 'user',
      bio: null,
      created_at: '',
      updated_at: '',
    },
  },
];

// Helper to attach category name to a post based on language

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** supabase-js does NOT throw on failed queries: it returns { error }. Every write must check it. */
function assertOk(error: { message?: string } | null | undefined, fallbackMessage: string): void {
  if (error) {
    console.error(fallbackMessage, error);
    throw new Error(error.message || fallbackMessage);
  }
}

/** Slugs: letters/digits (any script) separated by single hyphens, max 120 chars. */
export function normalizeSlug(raw: string): string {
  return (raw || '')
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    // \p{M} (combining marks) is essential: Bengali vowel signs / hasanta and Arabic harakat are marks
    .replace(/[^\p{L}\p{M}\p{N}-]+/gu, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Public-safe column lists. The profiles.email column is not readable via the API (migration 001). */
const AUTHOR_COLS = 'id, full_name, avatar_url, bio';
const COMMENTER_COLS = 'id, full_name, avatar_url';

const POST_SELECT = `
  *,
  author:profiles(${AUTHOR_COLS}),
  post_translations(*),
  category:categories(*, category_translations(*))
`;

/** A translation row only counts if it really has content (empty rows used to blank the article). */
function hasContent(t: any): boolean {
  return Boolean(t && String(t.title || '').trim() && String(t.content || '').trim());
}

function mapPostRow(item: any, lang: SupportedLanguage): Post {
  const translationMap: Record<string, any> = {};
  item.post_translations?.forEach((pt: any) => {
    if (hasContent(pt)) translationMap[pt.language_code] = pt;
  });
  return {
    ...item,
    translations: translationMap,
    category: {
      ...item.category,
      name:
        [lang, 'en', 'bn', 'ar']
          .map((l) => item.category?.category_translations?.find((ct: any) => ct.language_code === l)?.name)
          .find((n: string | undefined) => n && String(n).trim()) || item.category?.slug,
    },
  } as Post;
}

/** Posts already counted in this tab (in memory only: nothing is stored on the device). */
const viewedThisTab = new Set<string>();

function attachCategory(post: Post, lang: SupportedLanguage): Post {
  const cat = FALLBACK_CATEGORIES.find((c) => c.id === post.category_id);
  if (!cat) return post;
  const translation = cat.translations?.[lang] || cat.translations?.['en'];
  return {
    ...post,
    category: {
      ...cat,
      name: translation?.name || cat.slug,
    },
  };
}

export const api = {
  // Fetch All Categories
  async getCategories(lang: SupportedLanguage = 'en'): Promise<Category[]> {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*, category_translations(*)')
          .order('sort_order', { ascending: true });

        if (!error && data) {
          return data.map((item) => {
            const translationMap: Record<string, any> = {};
            item.category_translations?.forEach((ct: any) => {
              translationMap[ct.language_code] = ct;
            });
            return {
              ...item,
              translations: translationMap,
            };
          });
        }
        if (error) {
          console.error('Supabase getCategories error:', error);
        }
      } catch (err) {
        console.warn('Supabase fetch failed:', err);
      }
      return [];
    }
    return isDemoMode ? FALLBACK_CATEGORIES : [];
  },

  // Fetch Published Posts
  async getPosts(options?: {
    categorySlug?: string;
    /** filter by categories.id (used for the pinned categories on the home page) */
    categoryId?: string | number;
    lang?: SupportedLanguage;
    featuredOnly?: boolean;
    limit?: number;
  }): Promise<Post[]> {
    const lang = options?.lang || 'en';

    if (isSupabaseConfigured) {
      try {
        let targetCategoryId: string | null = null;
        if (options?.categorySlug) {
          // Resolve category ID from slug in Supabase
          const { data: catData, error: catErr } = await supabase
            .from('categories')
            .select('id')
            .eq('slug', options.categorySlug)
            .maybeSingle();

          if (catErr) {
            console.warn('Error fetching category by slug:', catErr);
          }
          if (!catData?.id) {
            // Category slug does not exist in database, so no posts exist for it
            return [];
          }
          targetCategoryId = catData.id;
        }

        let query = supabase
          .from('posts')
          .select(`
            *,
            author:profiles(id, full_name, avatar_url, bio),
            post_translations(*),
            category:categories(*, category_translations(*))
          `)
          .eq('status', 'published')
          .order('published_at', { ascending: false });

        if (targetCategoryId) {
          query = query.eq('category_id', targetCategoryId);
        } else if (options?.categoryId != null) {
          query = query.eq('category_id', options.categoryId);
        }

        if (options?.featuredOnly) {
          query = query.eq('is_featured', true);
        }

        if (options?.limit) {
          query = query.limit(options.limit);
        }

        const { data, error } = await query;
        if (!error && data) {
          return data.map((item) => mapPostRow(item, lang));
        }
        if (error) {
          console.error('Supabase query error:', error);
        }
      } catch (err) {
        console.warn('Supabase query failed:', err);
      }

      // Live Supabase connected: Return empty array so empty states show properly
      return [];
    }

    if (!isDemoMode) return [];
    let posts = [...FALLBACK_POSTS];
    if (options?.categoryId != null) {
      posts = posts.filter((p) => String(p.category_id) === String(options.categoryId));
    }
    if (options?.categorySlug) {
      const cat = FALLBACK_CATEGORIES.find((c) => c.slug === options.categorySlug);
      if (cat) {
        posts = posts.filter((p) => p.category_id === cat.id);
      } else {
        posts = [];
      }
    }
    if (options?.featuredOnly) {
      posts = posts.filter((p) => p.is_featured);
    }
    if (options?.limit) {
      posts = posts.slice(0, options.limit);
    }

    return posts.map((p) => attachCategory(p, lang));
  },

  // Fetch Single Post by Slug
  // `slug` is really a key: a numeric public_id (new links) or a legacy slug (old links keep working)
  async getPostBySlug(slug: string, lang: SupportedLanguage = 'en'): Promise<Post | null> {
    const isNumericKey = /^\d{6,15}$/.test(slug);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('posts')
          .select(`
            *,
            author:profiles(id, full_name, avatar_url, bio),
            post_translations(*),
            category:categories(*, category_translations(*))
          `)
          .eq(isNumericKey ? 'public_id' : 'slug', isNumericKey ? Number(slug) : slug)
          .maybeSingle();

        if (error) {
          console.warn('Supabase post fetch error', error);
          return null;
        }

        if (data) {
          return mapPostRow(data, lang);
        }
        return null;
      } catch (err) {
        console.warn('Supabase post fetch error', err);
        return null;
      }
    }

    if (!isDemoMode) return null;
    const post = FALLBACK_POSTS.find((p) => p.slug === slug || String(p.public_id ?? '') === slug);
    return post ? attachCategory(post, lang) : null;
  },

  // Search Posts
  async search(query: string, lang: SupportedLanguage = 'en', categorySlug?: string): Promise<Post[]> {
    const trimmed = query.trim().slice(0, 100);

    if (isSupabaseConfigured) {
      try {
        let ids: string[] = [];
        const { data: rows, error } = await supabase.rpc('search_posts', {
          p_query: trimmed,
          p_language_code: lang,
          p_category_slug: categorySlug ?? null,
          p_limit: 20,
          p_offset: 0,
        });
        if (!error) {
          ids = (rows || []).map((r: any) => String(r.post_id));
        } else {
          // Older databases (see supabase/migrations/005): search the translations directly instead.
          console.warn('search_posts RPC failed, using fallback search:', error.message);
          if (!trimmed) return [];
          const esc = trimmed.replace(/[%_\\,()]/g, ' ').trim();
          if (!esc) return [];
          const { data: hits, error: hitErr } = await supabase
            .from('post_translations')
            .select('post_id')
            .or(`title.ilike.%${esc}%,excerpt.ilike.%${esc}%,content.ilike.%${esc}%`)
            .limit(60);
          if (hitErr) throw hitErr;
          ids = Array.from(new Set((hits || []).map((h: any) => String(h.post_id)))).slice(0, 20);
        }
        if (ids.length === 0) return [];

        let q = supabase.from('posts').select(POST_SELECT).in('id', ids).eq('status', 'published');
        const { data, error: postsErr } = await q;
        if (postsErr) throw postsErr;

        const byId = new Map((data || []).map((row: any) => [String(row.id), row]));
        return ids
          .map((id) => byId.get(id))
          .filter(Boolean)
          .map((row: any) => mapPostRow(row, lang))
          .filter((p: Post) => !categorySlug || p.category?.slug === categorySlug)
          .filter((p: Post) => Object.keys(p.translations || {}).length > 0);
      } catch (err) {
        console.error('Search failed', err);
        return [];
      }
    }

    // Demo mode: in-memory filtering
    const allPosts = await this.getPosts({ lang, categorySlug });
    const needle = trimmed.toLowerCase();
    if (!needle) return allPosts;
    return allPosts.filter((post) => {
      const t = post.translations?.[lang] || post.translations?.['en'] || post.translations?.['bn'] || post.translations?.['ar'];
      if (!t) return false;
      return (
        t.title.toLowerCase().includes(needle) ||
        t.excerpt.toLowerCase().includes(needle) ||
        t.content.toLowerCase().includes(needle)
      );
    });
  },

  // Fetch Comments for a Post
  async getComments(postId: string): Promise<Comment[]> {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('comments')
          .select('*, user:profiles(id, full_name, avatar_url)')
          .eq('post_id', postId)
          .eq('status', 'approved')
          .order('created_at', { ascending: false });

        if (!error && data) return data;
      } catch (err) {
        console.warn('Failed to load comments from Supabase', err);
      }
    }

    return isDemoMode ? FALLBACK_COMMENTS.filter((c) => c.post_id === postId) : [];
  },

  // Add Comment
  async addComment(postId: string, userId: string, content: string, userProfile?: any): Promise<Comment> {
    const text = content.trim();
    if (!text) throw new Error('Comment is empty');
    if (text.length > 1000) throw new Error('Comment is too long (max 1000 characters)');

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('comments')
        .insert({ post_id: postId, user_id: userId, content: text, status: 'approved' })
        .select('*, user:profiles(id, full_name, avatar_url)')
        .single();

      // IMPORTANT: no silent in-memory fallback here. The old code showed a fake "posted" comment
      // even when the database rejected it, so the reader believed it was saved.
      assertOk(error, 'Could not post comment');
      return data as Comment;
    }

    const newComment: Comment = {
      id: `cm-${Date.now()}`,
      post_id: postId,
      user_id: userId,
      content: text,
      status: 'approved',
      created_at: new Date().toISOString(),
      user: userProfile || {
        id: userId,
        email: 'reader@albayan.org',
        full_name: 'Reader',
        avatar_url: null,
        role: 'user',
        bio: null,
        created_at: '',
        updated_at: '',
      },
    };
    FALLBACK_COMMENTS.unshift(newComment);
    return newComment;
  },

  // Record Post View (de-duplicated by the database; the server derives the visitor hash itself)
  async recordView(postId: string): Promise<void> {
    if (viewedThisTab.has(postId)) return;
    viewedThisTab.add(postId);

    if (isSupabaseConfigured) {
      try {
        await supabase.rpc('record_post_view', {
          p_post_id: postId,
        });
      } catch {
        /* analytics must never break reading */
      }
    } else {
      const p = FALLBACK_POSTS.find((item) => item.id === postId);
      if (p) p.view_count += 1;
    }
  },

  // ---------------- সুওয়াল-জওয়াব (migration 006) ----------------

  /**
   * Reader submits a question. Resolves to 'ok', 'invalid' (a field failed validation),
   * 'rate' (too many from this number today) or 'unavailable' (table missing / network).
   */
  async submitQuestion(input: {
    name: string;
    phone: string;
    address: string;
    question: string;
    language: SupportedLanguage;
    hideName: boolean;
  }): Promise<'ok' | 'invalid' | 'rate' | 'auth' | 'unavailable'> {
    if (!isSupabaseConfigured) return 'unavailable';
    try {
      const { error } = await supabase.rpc('submit_question', {
        p_name: input.name.trim(),
        p_phone: input.phone.trim(),
        p_address: input.address.trim(),
        p_question: input.question.trim(),
        p_language: input.language,
        p_hide_name: input.hideName,
      });
      if (!error) return 'ok';
      if (error.code === '22023') return 'invalid';
      if (error.code === 'P0429') return 'rate';
      if (error.code === '42501') return 'auth';
      console.error('submit_question failed', error);
      return 'unavailable';
    } catch {
      return 'unavailable';
    }
  },

  /** Published Q&A, newest first. `available: false` when migration 006 hasn't been run. */
  async getPublishedQuestions(limit = 10, offset = 0): Promise<{ items: PublicQuestion[]; total: number; available: boolean }> {
    if (!isSupabaseConfigured) return { items: [], total: 0, available: false };
    try {
      const { data, error } = await supabase.rpc('get_published_questions', { p_limit: limit, p_offset: offset });
      if (error) return { items: [], total: 0, available: false };
      const rows = (data || []) as any[];
      return {
        items: rows.map((r) => ({
          id: String(r.id),
          asker: r.asker ?? null,
          question: r.question,
          answer: r.answer,
          language: r.language,
          published_at: r.published_at ?? null,
        })),
        total: rows.length ? Number(rows[0].total) : offset,
        available: true,
      };
    } catch {
      return { items: [], total: 0, available: false };
    }
  },

  /** Admin: every question (RLS returns rows to admins only). */
  async getAdminQuestions(): Promise<QuestionRow[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase.from('questions').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) {
      if (error.code === 'PGRST205' || /questions/.test(error.message || '')) {
        throw new Error('QA_TABLE_MISSING');
      }
      assertOk(error, 'Could not load questions');
    }
    return (data || []).map((r: any) => ({ ...r, id: String(r.id) }));
  },

  /** Admin: edit / answer / publish a question. */
  async updateQuestion(
    id: string,
    patch: Partial<Pick<QuestionRow, 'question' | 'answer' | 'hide_name'>> & { status?: QuestionStatus },
  ): Promise<QuestionRow> {
    const row: Record<string, unknown> = { ...patch };
    if (patch.status === 'published') {
      const { data: authData } = await supabase.auth.getUser();
      row.answered_by = authData?.user?.id ?? null;
    }
    const { data, error } = await supabase.from('questions').update(row).eq('id', id).select('*').single();
    assertOk(error, 'Could not save the question');
    return { ...(data as any), id: String((data as any).id) };
  },

  /** Admin: delete a question for good. */
  async deleteQuestion(id: string): Promise<void> {
    const { error } = await supabase.from('questions').delete().eq('id', id);
    assertOk(error, 'Could not delete the question');
  },

  /**
   * Newsletter sign-up (migration 005). Resolves to 'ok', 'invalid' (bad address) or
   * 'unavailable' (database not set up yet / network error).
   */
  async subscribeNewsletter(email: string, lang: SupportedLanguage): Promise<'ok' | 'invalid' | 'unavailable'> {
    const clean = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean) || clean.length > 254) return 'invalid';
    if (!isSupabaseConfigured) return 'ok';
    try {
      const { error } = await supabase.rpc('subscribe_newsletter', { p_email: clean, p_language: lang });
      if (!error) return 'ok';
      return error.code === '22023' ? 'invalid' : 'unavailable';
    } catch {
      return 'unavailable';
    }
  },

  // Has the signed-in user liked this post? (RLS only returns the caller's own rows)
  async hasLiked(postId: string): Promise<boolean> {
    if (isSupabaseConfigured) {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return false;
      const { data, error } = await supabase
        .from('likes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', session.user.id)
        .maybeSingle();
      return !error && Boolean(data);
    }
    try {
      return Boolean(localStorage.getItem(`liked_${postId}`));
    } catch {
      return false;
    }
  },

  // Toggle Like — identity comes from the auth session on the server, never from the client
  async toggleLike(postId: string): Promise<{ liked: boolean; count: number }> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc('toggle_post_like', { p_post_id: postId });
      if (error) {
        if (error.code === '28000' || /authentication required|permission denied/i.test(error.message)) {
          throw new Error('AUTH_REQUIRED');
        }
        assertOk(error, 'Could not update like');
      }
      return { liked: Boolean(data?.liked), count: Number(data?.like_count ?? 0) };
    }

    // Demo mode
    const storageKey = `liked_${postId}`;
    const wasLiked = Boolean(localStorage.getItem(storageKey));
    const p = FALLBACK_POSTS.find((item) => item.id === postId);
    const newLiked = !wasLiked;
    if (newLiked) {
      localStorage.setItem(storageKey, '1');
      if (p) p.like_count += 1;
    } else {
      localStorage.removeItem(storageKey);
      if (p) p.like_count = Math.max(0, p.like_count - 1);
    }
    return { liked: newLiked, count: p ? p.like_count : 0 };
  },

  // ==========================================
  // ADMIN DASHBOARD METHODS
  // ==========================================

  // Get All Posts for Admin (Drafts, Published, etc.)
  async getAllAdminPosts(): Promise<Post[]> {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('posts')
          .select(`
            *,
            author:profiles(id, full_name, avatar_url, bio),
            post_translations(*),
            category:categories(*, category_translations(*))
          `)
          .order('created_at', { ascending: false });

        if (!error && data) {
          return data.map((item) => {
            const translationMap: Record<string, any> = {};
            item.post_translations?.forEach((pt: any) => {
              translationMap[pt.language_code] = pt;
            });
            return {
              ...item,
              translations: translationMap,
              category: {
                ...item.category,
                name: item.category?.category_translations?.[0]?.name || item.category?.slug,
              },
            };
          });
        }
      } catch (err) {
        console.warn('Error fetching admin posts', err);
      }
    }
    return FALLBACK_POSTS;
  },

  // Save / Update Post
  async savePost(postData: any): Promise<Post> {
    if (isSupabaseConfigured) {
      if (!postData.category_id) throw new Error('Please choose a category.');
      if (!isSafeHttpUrl(postData.featured_image)) throw new Error('Featured image must be a valid http(s) URL.');
      const ogImage = String(postData.og_image || '').trim() || null;
      if (ogImage && !isSafeHttpUrl(ogImage)) throw new Error('Social share image must be a valid http(s) URL.');
      const noindex = Boolean(postData.noindex);
      const status: string = ['draft', 'published', 'scheduled'].includes(postData.status) ? postData.status : 'draft';

      const langs = ['bn', 'ar', 'en'] as const;
      if (!langs.some((l) => hasContent(postData.translations?.[l]))) {
        throw new Error('Add a title and content in at least one language.');
      }

      const { data: authData, error: authErr } = await supabase.auth.getUser();
      assertOk(authErr, 'You are not signed in');
      const user = authData?.user;
      if (!user) throw new Error('You are not signed in.');

      const nowIso = new Date().toISOString();
      const isNew = !postData.id || String(postData.id).startsWith('new_');
      let postId: string = postData.id;

      // ---- SLUG: optional. A typed slug is used as-is (and must be unique); a blank one is automatic.
      const typedSlug = normalizeSlug(postData.slug);
      if (String(postData.slug || '').trim() && !typedSlug) {
        throw new Error('Slug is invalid. Use letters, numbers and hyphens only (or leave it empty for an automatic one).');
      }
      let slug = typedSlug;
      let slugIsAuto = false;
      if (!slug) {
        if (!isNew) {
          // Editing with a blank slug: keep the existing URL so published links never break
          const { data: cur, error: curErr } = await supabase.from('posts').select('slug').eq('id', postId).single();
          assertOk(curErr, 'Post not found');
          slug = cur!.slug;
        } else {
          slugIsAuto = true;
          const base = autoSlugBase(postData.translations);
          const { data: rows, error: likeErr } = await supabase
            .from('posts')
            .select('slug')
            .ilike('slug', `${base}%`)
            .limit(200);
          assertOk(likeErr, 'Could not check slug availability');
          slug = pickUniqueSlug(base, new Set((rows || []).map((r: any) => r.slug)));
        }
      }

      const friendly = (error: any, fallback: string) => {
        if (error?.code === '23505') throw new Error('This slug is already used by another post.');
        if (/og_image|noindex|meta_keywords/.test(error?.message || '')) {
          throw new Error('The database is missing the SEO columns. Run supabase/migrations/004_seo_fields.sql in the Supabase SQL Editor.');
        }
        assertOk(error, fallback);
      };

      if (isNew) {
        const insertRow = (s: string) =>
          supabase
            .from('posts')
            .insert({
              slug: s,
              category_id: postData.category_id,
              author_id: user.id, // the real signed-in admin (was a hard-coded fake UUID)
              featured_image: postData.featured_image,
              og_image: ogImage,
              noindex,
              status,
              is_featured: Boolean(postData.is_featured),
              published_at: status === 'published' ? nowIso : null,
            })
            .select('id')
            .single();

        let { data: created, error } = await insertRow(slug);
        // two admins saving the same title at the same moment: automatic slugs retry once with a random suffix
        if (error?.code === '23505' && slugIsAuto) {
          ({ data: created, error } = await insertRow(`${slug}-${randomSuffix(5)}`));
        }
        friendly(error, 'Could not create the post');
        postId = created!.id;
      } else {
        const { data: existing, error: exErr } = await supabase
          .from('posts')
          .select('published_at')
          .eq('id', postId)
          .single();
        assertOk(exErr, 'Post not found');

        const patch: Record<string, any> = {
          slug,
          category_id: postData.category_id,
          featured_image: postData.featured_image,
          og_image: ogImage,
          noindex,
          status,
          is_featured: Boolean(postData.is_featured),
          updated_at: nowIso,
        };
        // Publishing a draft must stamp published_at, otherwise it sorts first (NULLs-first on DESC) forever
        if (status === 'published' && !existing?.published_at) patch.published_at = nowIso;

        const { error } = await supabase.from('posts').update(patch).eq('id', postId);
        friendly(error, 'Could not update the post');
      }

      try {
        for (const lang of langs) {
          const t = postData.translations?.[lang];
          if (hasContent(t)) {
            const content = String(t.content);
            const excerpt = String(t.excerpt || '').trim() || content.replace(/\s+/g, ' ').slice(0, 160);
            const { error } = await supabase.from('post_translations').upsert(
              {
                post_id: postId,
                language_code: lang,
                title: String(t.title).trim().slice(0, 350),
                excerpt,
                content,
                meta_title: String(t.meta_title || t.title).slice(0, 250),
                meta_description: String(t.meta_description || '').trim() || excerpt.slice(0, 300),
                meta_keywords: String(t.meta_keywords || '').trim().slice(0, 300) || null,
                reading_time_min: Math.max(1, Number(t.reading_time_min) || 4),
                updated_at: nowIso,
              },
              { onConflict: 'post_id,language_code' }
            );
            if (/meta_keywords/.test(error?.message || '')) {
              throw new Error('The database is missing the SEO columns. Run supabase/migrations/004_seo_fields.sql in the Supabase SQL Editor.');
            }
            assertOk(error, `Could not save the ${lang.toUpperCase()} translation`);
          } else if (!isNew) {
            // Language was cleared in the editor: remove the stale row instead of leaving a blank article
            const { error } = await supabase
              .from('post_translations')
              .delete()
              .eq('post_id', postId)
              .eq('language_code', lang);
            assertOk(error, `Could not remove the ${lang.toUpperCase()} translation`);
          }
        }
      } catch (err) {
        // Best-effort rollback so a failed first save does not leave an empty "ghost" post behind
        if (isNew) await supabase.from('posts').delete().eq('id', postId);
        throw err;
      }

      const { data: saved, error: savedErr } = await supabase.from('posts').select('*').eq('id', postId).single();
      assertOk(savedErr, 'Saved, but could not reload the post');
      return saved as Post;
    }

    // In-memory update
    if (!String(postData.slug || '').trim()) {
      const prior = FALLBACK_POSTS.find((p) => p.id === postData.id);
      postData = {
        ...postData,
        slug:
          prior?.slug ||
          pickUniqueSlug(autoSlugBase(postData.translations), new Set(FALLBACK_POSTS.map((p) => p.slug))),
      };
    }
    const existingIdx = FALLBACK_POSTS.findIndex((p) => p.id === postData.id);
    if (existingIdx !== -1) {
      FALLBACK_POSTS[existingIdx] = {
        ...FALLBACK_POSTS[existingIdx],
        ...postData,
        updated_at: new Date().toISOString(),
      };
      return FALLBACK_POSTS[existingIdx];
    } else {
      const createdPost: Post = {
        id: `post_${Date.now()}`,
        slug: postData.slug,
        category_id: postData.category_id,
        author_id: '00000000-0000-0000-0000-000000000001',
        featured_image: postData.featured_image,
        status: postData.status || 'published',
        is_featured: postData.is_featured || false,
        view_count: 0,
        like_count: 0,
        published_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        translations: postData.translations,
        author: {
          id: '00000000-0000-0000-0000-000000000001',
          email: 'admin@albayan.org',
          full_name: 'Dr. Ahmad Hassan',
          avatar_url: null,
          role: 'admin',
          bio: null,
          created_at: '',
          updated_at: '',
        },
      };
      FALLBACK_POSTS.unshift(createdPost);
      return createdPost;
    }
  },

  // Delete Post
  async deletePost(postId: string): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('posts').delete().eq('id', postId);
      assertOk(error, 'Could not delete the post');
      return;
    }
    const idx = FALLBACK_POSTS.findIndex((p) => p.id === postId);
    if (idx !== -1) FALLBACK_POSTS.splice(idx, 1);
  },

  // Toggle Post Status (draft <-> published). Reads the CURRENT value from the database
  // (the old code looked in the demo array, so in live mode a post could never be un-published).
  async togglePostStatus(postId: string): Promise<string> {
    if (isSupabaseConfigured) {
      const { data: cur, error: curErr } = await supabase
        .from('posts')
        .select('status, published_at')
        .eq('id', postId)
        .single();
      assertOk(curErr, 'Post not found');
      const newStatus = cur?.status === 'published' ? 'draft' : 'published';
      const nowIso = new Date().toISOString();
      const patch: Record<string, any> = { status: newStatus, updated_at: nowIso };
      if (newStatus === 'published' && !cur?.published_at) patch.published_at = nowIso;
      const { error } = await supabase.from('posts').update(patch).eq('id', postId);
      assertOk(error, 'Could not change the post status');
      return newStatus;
    }
    const post = FALLBACK_POSTS.find((p) => p.id === postId);
    const newStatus = post?.status === 'published' ? 'draft' : 'published';
    if (post) post.status = newStatus as any;
    return newStatus;
  },

  // Toggle Featured
  async togglePostFeatured(postId: string): Promise<boolean> {
    if (isSupabaseConfigured) {
      const { data: cur, error: curErr } = await supabase
        .from('posts')
        .select('is_featured')
        .eq('id', postId)
        .single();
      assertOk(curErr, 'Post not found');
      const newFeatured = !cur?.is_featured;
      const { error } = await supabase.from('posts').update({ is_featured: newFeatured }).eq('id', postId);
      assertOk(error, 'Could not change the featured flag');
      return newFeatured;
    }
    const post = FALLBACK_POSTS.find((p) => p.id === postId);
    const newFeatured = !post?.is_featured;
    if (post) post.is_featured = newFeatured;
    return newFeatured;
  },

  // Save Category
  async saveCategory(catData: any): Promise<Category> {
    if (isSupabaseConfigured) {
      const slug = normalizeSlug(catData.slug);
      if (!slug) throw new Error('Slug is invalid. Use letters, numbers and hyphens only.');
      const langs = ['bn', 'ar', 'en'] as const;
      if (!langs.some((l) => String(catData.translations?.[l]?.name || '').trim())) {
        throw new Error('Add a name in at least one language.');
      }
      const imageUrl = catData.image_url ? String(catData.image_url).trim() : null;
      if (imageUrl && !isSafeHttpUrl(imageUrl)) throw new Error('Image must be a valid http(s) URL.');

      const friendly = (error: any, fallback: string) => {
        if (error?.code === '23505') throw new Error('This slug is already used by another category.');
        assertOk(error, fallback);
      };

      const isNew = !catData.id || String(catData.id).startsWith('cat_') || String(catData.id).startsWith('new_');
      let categoryId: string = catData.id;
      let row: any = null;

      if (isNew) {
        const { data: created, error } = await supabase
          .from('categories')
          .insert({ slug, image_url: imageUrl, sort_order: catData.sort_order || 99 })
          .select()
          .single();
        friendly(error, 'Could not create the category');
        categoryId = created!.id;
        row = created;
      } else {
        const { data: updated, error } = await supabase
          .from('categories')
          .update({ slug, image_url: imageUrl, updated_at: new Date().toISOString() })
          .eq('id', categoryId)
          .select()
          .single();
        friendly(error, 'Could not update the category');
        row = updated;
      }

      try {
        for (const lang of langs) {
          const tr = catData.translations?.[lang];
          const name = String(tr?.name || '').trim();
          if (name) {
            const { error } = await supabase.from('category_translations').upsert(
              {
                category_id: categoryId,
                language_code: lang,
                name: name.slice(0, 150),
                description: tr?.description || '',
              },
              { onConflict: 'category_id,language_code' }
            );
            assertOk(error, `Could not save the ${lang.toUpperCase()} name`);
          } else if (!isNew) {
            const { error } = await supabase
              .from('category_translations')
              .delete()
              .eq('category_id', categoryId)
              .eq('language_code', lang);
            assertOk(error, `Could not remove the ${lang.toUpperCase()} name`);
          }
        }
      } catch (err) {
        if (isNew) await supabase.from('categories').delete().eq('id', categoryId);
        throw err;
      }

      return { ...row, translations: catData.translations } as Category;
    }

    const existingIdx = FALLBACK_CATEGORIES.findIndex((c) => c.id === catData.id);
    if (existingIdx !== -1) {
      FALLBACK_CATEGORIES[existingIdx] = { ...FALLBACK_CATEGORIES[existingIdx], ...catData };
      return FALLBACK_CATEGORIES[existingIdx];
    } else {
      const newCat: Category = {
        id: `cat_${Date.now()}`,
        slug: catData.slug,
        image_url: catData.image_url || null,
        sort_order: FALLBACK_CATEGORIES.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        translations: catData.translations,
      };
      FALLBACK_CATEGORIES.push(newCat);
      return newCat;
    }
  },

  // Delete Category
  async deleteCategory(catId: string): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('categories').delete().eq('id', catId);
      if (error?.code === '23503') {
        throw new Error('This category still contains posts. Move or delete those posts first.');
      }
      assertOk(error, 'Could not delete the category');
      return;
    }
    const idx = FALLBACK_CATEGORIES.findIndex((c) => c.id === catId);
    if (idx !== -1) FALLBACK_CATEGORIES.splice(idx, 1);
  },

  // Admin Comments
  async getAdminComments(): Promise<Comment[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('comments')
        .select('*, user:profiles(id, full_name, avatar_url)')
        .order('created_at', { ascending: false });
      if (!error && data) return data;
      return [];
    }
    return FALLBACK_COMMENTS;
  },

  async updateCommentStatus(commentId: string, status: 'approved' | 'rejected'): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('comments').update({ status }).eq('id', commentId);
      assertOk(error, 'Could not update the comment');
      return;
    }
    const c = FALLBACK_COMMENTS.find((item) => item.id === commentId);
    if (c) c.status = status;
  },

  async deleteComment(commentId: string): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('comments').delete().eq('id', commentId);
      assertOk(error, 'Could not delete the comment');
      return;
    }
    const idx = FALLBACK_COMMENTS.findIndex((c) => c.id === commentId);
    if (idx !== -1) FALLBACK_COMMENTS.splice(idx, 1);
  },

  // Users Management
  /** true once migration 007 (user management) has been run */
  usersAdvanced: false as boolean,

  async getUsers(): Promise<any[]> {
    if (isSupabaseConfigured) {
      // Admin-only RPCs: e-mail addresses are not readable through a plain table select.
      // admin_users_overview (migration 007) adds status, last sign-in and post counts.
      const adv = await supabase.rpc('admin_users_overview');
      if (!adv.error) {
        api.usersAdvanced = true;
        return adv.data || [];
      }
      api.usersAdvanced = false;
      const { data, error } = await supabase.rpc('admin_list_users');
      assertOk(error, 'Could not load users');
      return data || [];
    }
    return [
      {
        id: '00000000-0000-0000-0000-000000000001',
        email: 'admin@albayan.org',
        full_name: 'মাওলানা ড. আহমদ হাসান / Dr. Ahmad Hassan',
        role: 'admin',
        created_at: '2026-01-10T12:00:00Z',
      },
      {
        id: '00000000-0000-0000-0000-000000000002',
        email: 'reader@albayan.org',
        full_name: 'আব্দুর রহমান / Abdur Rahman',
        role: 'user',
        created_at: '2026-02-14T09:30:00Z',
      },
      {
        id: '00000000-0000-0000-0000-000000000003',
        email: 'tariq@example.com',
        full_name: 'Tariq Al-Mansoor',
        role: 'user',
        created_at: '2026-03-01T15:20:00Z',
      },
    ];
  },

  async setUserDisabled(userId: string, disabled: boolean): Promise<void> {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase.rpc('admin_set_user_disabled', { p_user: userId, p_disabled: disabled });
    assertOk(error, 'Could not change the account status');
  },

  async setUserPassword(userId: string, password: string): Promise<void> {
    if (!isSupabaseConfigured) return;
    if (password.length < 8) throw new Error('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।');
    const { error } = await supabase.rpc('admin_set_user_password', { p_user: userId, p_password: password });
    assertOk(error, 'Could not change the password');
  },

  async deleteUser(userId: string): Promise<void> {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase.rpc('admin_delete_user', { p_user: userId });
    assertOk(error, 'Could not delete the user');
  },

  async updateUserRole(userId: string, newRole: 'user' | 'admin'): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
      assertOk(error, 'Could not change the role');
    }
  },

  // Media Library
  async getMedia(): Promise<any[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('media_library')
        .select('*')
        .order('created_at', { ascending: false });
      assertOk(error, 'Could not load the media library');
      return data || [];
    }
    return [
      {
        id: 'm1',
        filename: 'surah_inshirah_cover.jpg',
        file_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80',
        file_size: 420000,
        mime_type: 'image/jpeg',
        created_at: new Date().toISOString(),
      },
      {
        id: 'm2',
        filename: 'prophetic_mercy.jpg',
        file_url: 'https://images.unsplash.com/photo-1590076215667-873d489587f7?w=1200&auto=format&fit=crop&q=80',
        file_size: 610000,
        mime_type: 'image/jpeg',
        created_at: new Date().toISOString(),
      },
      {
        id: 'm3',
        filename: 'quran_calligraphy.jpg',
        file_url: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=800&auto=format&fit=crop&q=80',
        file_size: 380000,
        mime_type: 'image/jpeg',
        created_at: new Date().toISOString(),
      },
      {
        id: 'm4',
        filename: 'daily_dua_fortress.jpg',
        file_url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200&auto=format&fit=crop&q=80',
        file_size: 512000,
        mime_type: 'image/jpeg',
        created_at: new Date().toISOString(),
      },
    ];
  },

  // Analytics KPI Summary
  async getAnalyticsSummary(): Promise<any> {
    if (isSupabaseConfigured) {
      try {
        const [
          { count: totalPosts },
          { count: publishedPosts },
          { count: draftPosts },
          { count: totalCategories },
          { count: totalUsers },
          { count: totalComments },
          { data: viewStats },
        ] = await Promise.all([
          supabase.from('posts').select('*', { count: 'exact', head: true }),
          supabase.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'published'),
          supabase.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
          supabase.from('categories').select('*', { count: 'exact', head: true }),
          supabase.from('profiles').select('id', { count: 'exact', head: true }),
          supabase.from('comments').select('*', { count: 'exact', head: true }),
          supabase.from('posts').select('view_count, like_count'),
        ]);

        const totalViews = viewStats?.reduce((acc, p) => acc + (p.view_count || 0), 0) ?? 0;
        const totalLikes = viewStats?.reduce((acc, p) => acc + (p.like_count || 0), 0) ?? 0;

        // REAL traffic numbers (visitor_sessions = site-wide page views, one visitor = one browser)
        const [overviewRes, totalsRes, langRes] = await Promise.all([
          supabase.rpc('admin_traffic_overview', { p_days: 7 }),
          supabase.rpc('admin_traffic_totals'),
          supabase.rpc('admin_language_share'),
        ]);
        [overviewRes, totalsRes, langRes].forEach((r) => {
          if (r.error) console.warn('analytics RPC failed (run migration 002?)', r.error.message);
        });

        const days = ((overviewRes.data as any[]) || []).map((r) => ({
          date: String(r.day),
          pageViews: Number(r.page_views),
          visitors: Number(r.visitors),
          articleViews: Number(r.article_views),
        }));
        const tRow: any = Array.isArray(totalsRes.data) ? totalsRes.data[0] || {} : totalsRes.data || {};
        const n = (v: any) => Number(v || 0);

        const langRows = ((langRes.data as any[]) || []).map((r) => ({ language: String(r.language), visitors: Number(r.visitors) }));
        const langTotal = langRows.reduce((acc, r) => acc + r.visitors, 0);

        const peak = days.reduce((best, d) => (d.pageViews > (best?.pageViews ?? 0) ? d : best), null as null | (typeof days)[number]);

        return {
          totalPosts: totalPosts ?? 0,
          publishedPosts: publishedPosts ?? 0,
          draftPosts: draftPosts ?? 0,
          totalCategories: totalCategories ?? 0,
          totalUsers: totalUsers ?? 0,
          totalComments: totalComments ?? 0,
          totalLikes,
          totalViews, // all-time article reads
          visitorsToday: n(tRow.visitors_today),
          visitorsWeek: n(tRow.visitors_7d), // distinct browsers over 7 days (not a sum of daily numbers)
          visitorsMonth: n(tRow.visitors_30d),
          pageViewsWeek: n(tRow.page_views_7d),
          pageViewsMonth: n(tRow.page_views_30d),
          visitorsChangePct: pctChange(n(tRow.visitors_7d), n(tRow.visitors_prev_7d)),
          pageViewsChangePct: pctChange(n(tRow.page_views_7d), n(tRow.page_views_prev_7d)),
          peakDay: peak ? new Date(`${peak.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' }) : null,
          languageShare: langRows.map((r) => ({
            ...r,
            pct: langTotal ? Math.round((r.visitors / langTotal) * 100) : 0,
          })),
          dailyTrend: days.map((d) => ({
            day: new Date(`${d.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' }),
            visitors: d.visitors,
            views: d.pageViews,
            articleViews: d.articleViews,
          })),
        };
      } catch (err) {
        console.warn('Error fetching analytics from Supabase', err);
      }
    }

    const totalViews = FALLBACK_POSTS.reduce((acc, p) => acc + p.view_count, 0);
    const totalLikes = FALLBACK_POSTS.reduce((acc, p) => acc + p.like_count, 0);

    return {
      totalPosts: FALLBACK_POSTS.length,
      publishedPosts: FALLBACK_POSTS.filter((p) => p.status === 'published').length,
      draftPosts: FALLBACK_POSTS.filter((p) => p.status === 'draft').length,
      totalCategories: FALLBACK_CATEGORIES.length,
      totalUsers: 142,
      totalComments: FALLBACK_COMMENTS.length,
      totalLikes,
      totalViews,
      visitorsToday: 384,
      visitorsWeek: 2640,
      visitorsMonth: 11450,
      pageViewsWeek: 5200,
      pageViewsMonth: 21800,
      visitorsChangePct: 18,
      pageViewsChangePct: 12,
      peakDay: 'Friday',
      languageShare: [
        { language: 'bn', visitors: 64, pct: 64 },
        { language: 'en', visitors: 22, pct: 22 },
        { language: 'ar', visitors: 14, pct: 14 },
      ],
      dailyTrend: [
        { day: 'Sat', visitors: 280, views: 510, articleViews: 300 },
        { day: 'Sun', visitors: 340, views: 620 },
        { day: 'Mon', visitors: 310, views: 590 },
        { day: 'Tue', visitors: 420, views: 810 },
        { day: 'Wed', visitors: 390, views: 740 },
        { day: 'Thu', visitors: 460, views: 920 },
        { day: 'Fri', visitors: 580, views: 1150 },
      ],
    };
  },

  // Contact form (stored in public.contact_messages; only admins can read them)
  async submitContactMessage(input: { name: string; email: string; subject?: string; message: string }): Promise<void> {
    const name = input.name.trim().slice(0, 120);
    const email = input.email.trim().slice(0, 200);
    const subject = (input.subject || '').trim().slice(0, 200);
    const message = input.message.trim();
    if (!name || !email || message.length < 5) throw new Error('Please fill in all required fields.');
    if (message.length > 4000) throw new Error('Message is too long (max 4000 characters).');

    if (isSupabaseConfigured) {
      // no .select() on purpose: anonymous visitors may insert but can never read the table
      const { error } = await supabase
        .from('contact_messages')
        .insert({ name, email, subject: subject || null, message });
      assertOk(error, 'Could not send your message');
    }
  },

  // Site settings (key/value JSON in public.site_settings; readable by everyone, writable by admins)
  async getSiteSettings(): Promise<Record<string, any>> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('site_settings').select('key, value');
      assertOk(error, 'Could not load settings');
      return Object.fromEntries((data || []).map((r: any) => [r.key, r.value]));
    }
    return {};
  },

  /** One setting's JSON value (null if unset or the database isn't reachable). */
  async getSiteSetting(key: string): Promise<unknown> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await supabase.from('site_settings').select('value').eq('key', key).maybeSingle();
      if (error) return null;
      return data?.value ?? null;
    } catch {
      return null;
    }
  },

  async saveSiteSettings(values: Record<string, any>): Promise<void> {
    if (!isSupabaseConfigured) return;
    const { data: authData } = await supabase.auth.getUser();
    const rows = Object.entries(values).map(([key, value]) => ({
      key,
      value,
      updated_at: new Date().toISOString(),
      updated_by: authData?.user?.id ?? null,
    }));
    const { error } = await supabase.from('site_settings').upsert(rows, { onConflict: 'key' });
    assertOk(error, 'Could not save settings');
  },

  // ==========================================================================
  // Secrets (AI keys, Telegram bot) and Telegram tests — migration 009. Values are write-only:
  // the browser can only see whether a key is set and its last 4 characters.
  // ==========================================================================

  async getSecretStatus(): Promise<Record<string, { hint: string; updated_at: string }>> {
    if (!isSupabaseConfigured) return {};
    const { data, error } = await supabase.rpc('admin_secret_status');
    assertOk(error, 'Could not load keys');
    return Object.fromEntries(((data as any[]) || []).map((r) => [r.key, { hint: r.hint, updated_at: r.updated_at }]));
  },

  /** Save (or, with an empty value, remove) one secret. */
  async setSecret(key: string, value: string): Promise<void> {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase.rpc('admin_set_secret', { p_key: key, p_value: value });
    assertOk(error, 'Could not save the key');
  },

  /**
   * Call the Telegram bot from the database and wait for its answer.
   * 'getMe' = check the token, 'getUpdates' = recent chats (to find the chat id), 'test' = send a test message.
   */
  async telegramCall(method: 'getMe' | 'getUpdates' | 'test'): Promise<{ status: number | null; body: any; error?: string } | null> {
    if (!isSupabaseConfigured) return null;
    const { data: id, error } = await supabase.rpc('admin_telegram_call', { p_method: method });
    assertOk(error, 'Telegram call failed');
    if (id == null) return null; // bot token / chat id not saved
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 600));
      const { data, error: e2 } = await supabase.rpc('admin_telegram_result', { p_id: id });
      assertOk(e2, 'Telegram call failed');
      const row = (data as any[])?.[0];
      if (row?.done) {
        let body: any = null;
        try { body = row.content ? JSON.parse(row.content) : null; } catch { body = row.content; }
        return { status: row.status_code, body, error: row.error_msg || undefined };
      }
    }
    return { status: null, body: null, error: 'timeout' };
  },

  // ==========================================================================
  // Hadis library (public.hadiths, migration 008) and "today's hadis"
  // ==========================================================================

  /**
   * Published hadis (admins also get hidden ones). `fromDb` is false when migration 008 has not been run yet;
   * then the built-in list is returned so pages keep working.
   */
  async getHadiths(): Promise<{ items: HadisItem[]; fromDb: boolean }> {
    if (!isSupabaseConfigured) return { items: BUILTIN_HADIS, fromDb: false };
    try {
      const { data, error } = await supabase
        .from('hadiths')
        .select('id, arabic, text, narrator, source, topic, sort_order, is_published')
        .order('sort_order', { ascending: true })
        .order('id', { ascending: true })
        .limit(1000);
      if (error) return { items: BUILTIN_HADIS, fromDb: false };
      return { items: (data || []).map(normalizeHadis).filter((h): h is HadisItem => !!h), fromDb: true };
    } catch {
      return { items: BUILTIN_HADIS, fromDb: false };
    }
  },

  async getHadisToday(): Promise<HadisToday> {
    return normalizeHadisToday(await this.getSiteSetting(HADITH_TODAY_KEY));
  },

  async setHadisToday(hadithId: number | null): Promise<void> {
    await this.saveSiteSettings({ [HADITH_TODAY_KEY]: { hadith_id: hadithId } });
  },

  /** Insert (no id) or update a hadis. Admin only (enforced by the database). */
  async saveHadith(input: Omit<HadisItem, 'id'> & { id?: number | null }): Promise<HadisItem> {
    const clean = normalizeHadis({ ...input, id: input.id ?? 0 });
    if (!clean || !hasHadisContent(clean)) throw new Error('আরবি মূলপাঠ অথবা অন্তত একটি ভাষার অনুবাদ দিন।');
    const row = {
      arabic: clean.arabic,
      text: clean.text,
      narrator: clean.narrator,
      source: clean.source,
      topic: clean.topic,
      sort_order: Math.max(-100000, Math.min(100000, Math.round(clean.sort_order))),
      is_published: clean.is_published,
    };
    const q = input.id
      ? supabase.from('hadiths').update(row).eq('id', input.id).select().single()
      : supabase.from('hadiths').insert(row).select().single();
    const { data, error } = await q;
    assertOk(error, 'Could not save the hadis');
    return normalizeHadis(data)!;
  },

  async deleteHadith(id: number): Promise<void> {
    const { error } = await supabase.from('hadiths').delete().eq('id', id);
    assertOk(error, 'Could not delete the hadis');
  },

  // Media library entries (links to images; real file upload is a suggested next feature)
  async addMediaItem(input: { filename: string; file_url: string }): Promise<any> {
    const file_url = input.file_url.trim();
    if (!isSafeHttpUrl(file_url)) throw new Error('Image URL must start with http:// or https://');
    const filename = (input.filename.trim() || file_url.split('/').pop()?.split('?')[0] || 'image').slice(0, 255);
    if (isSupabaseConfigured) {
      const { data: authData } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from('media_library')
        .insert({ filename, file_url, mime_type: 'image/jpeg', file_size: 0, uploaded_by: authData?.user?.id ?? null })
        .select()
        .single();
      assertOk(error, 'Could not add the media item');
      return data;
    }
    return { id: `m_${Date.now()}`, filename, file_url, file_size: 0, mime_type: 'image/jpeg', created_at: new Date().toISOString() };
  },

  async deleteMediaItem(id: string): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('media_library').delete().eq('id', id);
      assertOk(error, 'Could not delete the media item');
    }
  },

  // ==========================================================================
  // SEO / server-rendering helpers
  // ==========================================================================

  /**
   * Paginated list of ALL published posts (+ exact total for pagination).
   * A post is written in whichever language its author chose (bn / ar / en); posts that have no version in
   * `lang` are still listed and shown in their original language — readers translate them on the post page.
   */
  async getPostsPage(opts: {
    lang: SupportedLanguage;
    categorySlug?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ posts: Post[]; total: number }> {
    const lang = opts.lang;
    const page = Math.max(1, Math.floor(opts.page || 1));
    const size = Math.min(50, Math.max(1, Math.floor(opts.pageSize || 12)));
    const from = (page - 1) * size;

    if (isSupabaseConfigured) {
      try {
        let categoryId: string | null = null;
        if (opts.categorySlug) {
          const { data: cat } = await supabase.from('categories').select('id').eq('slug', opts.categorySlug).maybeSingle();
          if (!cat?.id) return { posts: [], total: 0 };
          categoryId = cat.id;
        }
        let q = supabase
          .from('posts')
          .select(
            `*, author:profiles(id, full_name, avatar_url, bio), post_translations(*), category:categories(*, category_translations(*))`,
            { count: 'exact' }
          )
          .eq('status', 'published')
          .order('published_at', { ascending: false })
          .range(from, from + size - 1);
        if (categoryId) q = q.eq('category_id', categoryId);
        const { data, error, count } = await q;
        if (error) throw error;
        return {
          posts: (data || []).map((r: any) => mapPostRow(r, lang)).filter((p) => Object.keys(p.translations || {}).length > 0),
          total: count ?? 0,
        };
      } catch (err) {
        console.error('getPostsPage failed', err);
        return { posts: [], total: 0 };
      }
    }

    if (!isDemoMode) return { posts: [], total: 0 };
    let all = FALLBACK_POSTS.filter((p) => p.status === 'published' && Object.keys(p.translations || {}).length > 0);
    if (opts.categorySlug) {
      const cat = FALLBACK_CATEGORIES.find((c) => c.slug === opts.categorySlug);
      all = cat ? all.filter((p) => p.category_id === cat.id) : [];
    }
    return { posts: all.slice(from, from + size).map((p) => attachCategory(p, lang)), total: all.length };
  },

  async getCategoryBySlug(slug: string, lang: SupportedLanguage): Promise<Category | null> {
    const cats = await this.getCategories(lang);
    return cats.find((c) => c.slug === slug) || null;
  },

  /** Minimal data for sitemap.xml: every published post with the languages it exists in. */
  async getSitemapPosts(): Promise<
    { id: string; public_id: number | null; slug: string; updated_at: string; published_at: string | null; noindex: boolean; langs: SupportedLanguage[] }[]
  > {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('id, public_id, slug, updated_at, published_at, noindex, post_translations(language_code, title, content)')
          .eq('status', 'published')
          .order('published_at', { ascending: false })
          .limit(5000);
        if (error) throw error;
        return (data || []).map((r: any) => ({
          id: r.id,
          public_id: r.public_id ?? null,
          slug: r.slug,
          updated_at: r.updated_at,
          published_at: r.published_at,
          noindex: Boolean(r.noindex),
          langs: (r.post_translations || [])
            .filter((t: any) => hasContent(t))
            .map((t: any) => t.language_code),
        }));
      } catch (err) {
        console.error('getSitemapPosts failed', err);
        return [];
      }
    }
    if (!isDemoMode) return [];
    return FALLBACK_POSTS.filter((p) => p.status === 'published').map((p) => ({
      id: p.id,
      public_id: p.public_id ?? null,
      slug: p.slug,
      updated_at: p.updated_at,
      published_at: p.published_at,
      noindex: Boolean(p.noindex),
      langs: Object.keys(p.translations || {}) as SupportedLanguage[],
    }));
  },
};
