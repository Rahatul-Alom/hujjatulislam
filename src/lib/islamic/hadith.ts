import type { Language } from '../translations';

export interface Hadith {
  id: number;
  arabic: string;
  text: Record<Language, string>;
  narrator: Record<Language, string>;
  source: Record<Language, string>;
  topic: Record<Language, string>;
}

/** Well-known authentic hadith (Bukhari / Muslim / Tirmidhi). Arabic matn as in the standard editions. */
export const HADITHS: Hadith[] = [
  {
    id: 1,
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    text: {
      bn: 'নিশ্চয়ই সকল আমল নিয়তের ওপর নির্ভরশীল, আর প্রত্যেক ব্যক্তি তা-ই পাবে যার সে নিয়ত করেছে।',
      ar: 'إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى.',
      en: 'Actions are only by intentions, and every person shall have only what they intended.',
    },
    narrator: { bn: 'হযরত উমর ইবনুল খাত্তাব (রা.)', ar: 'عمر بن الخطاب رضي الله عنه', en: "'Umar ibn al-Khattab (RA)" },
    source: { bn: 'সহিহ বুখারি ১; সহিহ মুসলিম ১৯০৭', ar: 'صحيح البخاري ١، صحيح مسلم ١٩٠٧', en: 'Sahih al-Bukhari 1; Sahih Muslim 1907' },
    topic: { bn: 'নিয়ত', ar: 'النية', en: 'Intention' },
  },
  {
    id: 2,
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    text: {
      bn: 'তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে কুরআন শেখে এবং অন্যকে শেখায়।',
      ar: 'خيركم من تعلّم القرآن وعلّمه.',
      en: 'The best of you are those who learn the Quran and teach it.',
    },
    narrator: { bn: 'হযরত উসমান ইবনে আফফান (রা.)', ar: 'عثمان بن عفان رضي الله عنه', en: "'Uthman ibn 'Affan (RA)" },
    source: { bn: 'সহিহ বুখারি ৫০২৭', ar: 'صحيح البخاري ٥٠٢٧', en: 'Sahih al-Bukhari 5027' },
    topic: { bn: 'কুরআন', ar: 'القرآن', en: 'Quran' },
  },
  {
    id: 3,
    arabic: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',
    text: {
      bn: 'তোমাদের কেউ ততক্ষণ পর্যন্ত প্রকৃত মুমিন হতে পারবে না, যতক্ষণ না সে তার ভাইয়ের জন্য তা-ই পছন্দ করবে যা সে নিজের জন্য পছন্দ করে।',
      ar: 'لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه.',
      en: 'None of you truly believes until he loves for his brother what he loves for himself.',
    },
    narrator: { bn: 'হযরত আনাস ইবনে মালিক (রা.)', ar: 'أنس بن مالك رضي الله عنه', en: 'Anas ibn Malik (RA)' },
    source: { bn: 'সহিহ বুখারি ১৩; সহিহ মুসলিম ৪৫', ar: 'صحيح البخاري ١٣، صحيح مسلم ٤٥', en: 'Sahih al-Bukhari 13; Sahih Muslim 45' },
    topic: { bn: 'ভ্রাতৃত্ব', ar: 'الأخوة', en: 'Brotherhood' },
  },
  {
    id: 4,
    arabic: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ',
    text: {
      bn: 'যে ব্যক্তি আল্লাহ ও পরকালের প্রতি ঈমান রাখে, সে যেন ভালো কথা বলে অথবা চুপ থাকে।',
      ar: 'من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت.',
      en: 'Whoever believes in Allah and the Last Day, let him speak good or remain silent.',
    },
    narrator: { bn: 'হযরত আবু হুরায়রা (রা.)', ar: 'أبو هريرة رضي الله عنه', en: 'Abu Hurairah (RA)' },
    source: { bn: 'সহিহ বুখারি ৬০১৮; সহিহ মুসলিম ৪৭', ar: 'صحيح البخاري ٦٠١٨، صحيح مسلم ٤٧', en: 'Sahih al-Bukhari 6018; Sahih Muslim 47' },
    topic: { bn: 'জিহ্বার হেফাজত', ar: 'حفظ اللسان', en: 'Guarding the tongue' },
  },
  {
    id: 5,
    arabic: 'لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ',
    text: {
      bn: 'কুস্তিতে প্রতিপক্ষকে হারিয়ে দেওয়া ব্যক্তি শক্তিশালী নয়; প্রকৃত শক্তিশালী সে, যে রাগের সময় নিজেকে নিয়ন্ত্রণ করতে পারে।',
      ar: 'ليس الشديد بالصُّرَعة، إنما الشديد الذي يملك نفسه عند الغضب.',
      en: 'The strong person is not the one who overcomes others in wrestling; the strong one is he who controls himself when angry.',
    },
    narrator: { bn: 'হযরত আবু হুরায়রা (রা.)', ar: 'أبو هريرة رضي الله عنه', en: 'Abu Hurairah (RA)' },
    source: { bn: 'সহিহ বুখারি ৬১১৪; সহিহ মুসলিম ২৬০৯', ar: 'صحيح البخاري ٦١١٤، صحيح مسلم ٢٦٠٩', en: 'Sahih al-Bukhari 6114; Sahih Muslim 2609' },
    topic: { bn: 'রাগ নিয়ন্ত্রণ', ar: 'كظم الغيظ', en: 'Controlling anger' },
  },
  {
    id: 6,
    arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
    text: {
      bn: 'তোমার ভাইয়ের সামনে তোমার মুচকি হাসিও তোমার জন্য একটি সদকা।',
      ar: 'تبسّمك في وجه أخيك لك صدقة.',
      en: 'Your smiling in the face of your brother is charity for you.',
    },
    narrator: { bn: 'হযরত আবু যর গিফারি (রা.)', ar: 'أبو ذر الغفاري رضي الله عنه', en: 'Abu Dharr al-Ghifari (RA)' },
    source: { bn: 'জামে তিরমিযি ১৯৫৬', ar: 'جامع الترمذي ١٩٥٦', en: "Jami' at-Tirmidhi 1956" },
    topic: { bn: 'উত্তম আচরণ', ar: 'حسن الخلق', en: 'Good character' },
  },
  {
    id: 7,
    arabic: 'إِنَّ اللَّهَ لَا يَنْظُرُ إِلَى صُوَرِكُمْ وَأَمْوَالِكُمْ، وَلَكِنْ يَنْظُرُ إِلَى قُلُوبِكُمْ وَأَعْمَالِكُمْ',
    text: {
      bn: 'নিশ্চয়ই আল্লাহ তোমাদের চেহারা ও সম্পদের দিকে তাকান না; বরং তিনি তাকান তোমাদের অন্তর ও আমলের দিকে।',
      ar: 'إن الله لا ينظر إلى صوركم وأموالكم، ولكن ينظر إلى قلوبكم وأعمالكم.',
      en: 'Allah does not look at your appearance or your wealth; rather He looks at your hearts and your deeds.',
    },
    narrator: { bn: 'হযরত আবু হুরায়রা (রা.)', ar: 'أبو هريرة رضي الله عنه', en: 'Abu Hurairah (RA)' },
    source: { bn: 'সহিহ মুসলিম ২৫৬৪', ar: 'صحيح مسلم ٢٥٦٤', en: 'Sahih Muslim 2564' },
    topic: { bn: 'অন্তরের পবিত্রতা', ar: 'صلاح القلب', en: 'Purity of heart' },
  },
  {
    id: 8,
    arabic: 'أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
    text: {
      bn: 'আল্লাহর কাছে সবচেয়ে প্রিয় আমল সেটি, যা নিয়মিত করা হয় — যদিও তা অল্প হয়।',
      ar: 'أحبّ الأعمال إلى الله أدومها وإن قلّ.',
      en: 'The most beloved of deeds to Allah are those done consistently, even if they are small.',
    },
    narrator: { bn: 'উম্মুল মুমিনিন হযরত আয়েশা (রা.)', ar: 'عائشة رضي الله عنها', en: "'A'ishah (RA)" },
    source: { bn: 'সহিহ বুখারি ৬৪৬৪; সহিহ মুসলিম ৭৮৩', ar: 'صحيح البخاري ٦٤٦٤، صحيح مسلم ٧٨٣', en: 'Sahih al-Bukhari 6464; Sahih Muslim 783' },
    topic: { bn: 'নিয়মিত আমল', ar: 'المداومة على العمل', en: 'Consistency' },
  },
  {
    id: 9,
    arabic: 'يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا',
    text: {
      bn: 'তোমরা সহজ করো, কঠিন কোরো না; সুসংবাদ দাও, বিতৃষ্ণা সৃষ্টি কোরো না।',
      ar: 'يسّروا ولا تعسّروا، وبشّروا ولا تنفّروا.',
      en: 'Make things easy and do not make them difficult; give glad tidings and do not drive people away.',
    },
    narrator: { bn: 'হযরত আনাস ইবনে মালিক (রা.)', ar: 'أنس بن مالك رضي الله عنه', en: 'Anas ibn Malik (RA)' },
    source: { bn: 'সহিহ বুখারি ৬৯; সহিহ মুসলিম ১৭৩৪', ar: 'صحيح البخاري ٦٩، صحيح مسلم ١٧٣٤', en: 'Sahih al-Bukhari 69; Sahih Muslim 1734' },
    topic: { bn: 'দাওয়াহ', ar: 'الدعوة', en: 'Calling to good' },
  },
  {
    id: 10,
    arabic: 'الطُّهُورُ شَطْرُ الْإِيمَانِ',
    text: {
      bn: 'পবিত্রতা ঈমানের অর্ধেক।',
      ar: 'الطّهور شطر الإيمان.',
      en: 'Purity is half of faith.',
    },
    narrator: { bn: 'হযরত আবু মালিক আশআরি (রা.)', ar: 'أبو مالك الأشعري رضي الله عنه', en: "Abu Malik al-Ash'ari (RA)" },
    source: { bn: 'সহিহ মুসলিম ২২৩', ar: 'صحيح مسلم ٢٢٣', en: 'Sahih Muslim 223' },
    topic: { bn: 'পবিত্রতা', ar: 'الطهارة', en: 'Purity' },
  },
  {
    id: 11,
    arabic: 'الدِّينُ النَّصِيحَةُ',
    text: {
      bn: 'দ্বীন হলো কল্যাণকামিতা (নসিহত)।',
      ar: 'الدين النصيحة.',
      en: 'The religion is sincere goodwill (naseehah).',
    },
    narrator: { bn: 'হযরত তামিম আদ-দারি (রা.)', ar: 'تميم الداري رضي الله عنه', en: 'Tamim ad-Dari (RA)' },
    source: { bn: 'সহিহ মুসলিম ৫৫', ar: 'صحيح مسلم ٥٥', en: 'Sahih Muslim 55' },
    topic: { bn: 'আন্তরিকতা', ar: 'النصيحة', en: 'Sincerity' },
  },
  {
    id: 12,
    arabic: 'الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ',
    text: {
      bn: 'প্রকৃত মুসলিম সে, যার জিহ্বা ও হাত থেকে অন্য মুসলিমরা নিরাপদ থাকে।',
      ar: 'المسلم من سلم المسلمون من لسانه ويده.',
      en: 'A Muslim is the one from whose tongue and hands the Muslims are safe.',
    },
    narrator: { bn: 'হযরত আবদুল্লাহ ইবনে আমর (রা.)', ar: 'عبد الله بن عمرو رضي الله عنهما', en: "'Abdullah ibn 'Amr (RA)" },
    source: { bn: 'সহিহ বুখারি ১০; সহিহ মুসলিম ৪০', ar: 'صحيح البخاري ١٠، صحيح مسلم ٤٠', en: 'Sahih al-Bukhari 10; Sahih Muslim 40' },
    topic: { bn: 'মুসলিমের পরিচয়', ar: 'صفة المسلم', en: 'Who is a Muslim' },
  },
  {
    id: 13,
    arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    text: {
      bn: 'যে ব্যক্তি জ্ঞান অন্বেষণের জন্য কোনো পথে চলে, আল্লাহ তার জন্য জান্নাতের পথ সহজ করে দেন।',
      ar: 'من سلك طريقًا يلتمس فيه علمًا سهّل الله له به طريقًا إلى الجنة.',
      en: 'Whoever takes a path in search of knowledge, Allah makes easy for him a path to Paradise.',
    },
    narrator: { bn: 'হযরত আবু হুরায়রা (রা.)', ar: 'أبو هريرة رضي الله عنه', en: 'Abu Hurairah (RA)' },
    source: { bn: 'সহিহ মুসলিম ২৬৯৯', ar: 'صحيح مسلم ٢٦٩٩', en: 'Sahih Muslim 2699' },
    topic: { bn: 'জ্ঞান অর্জন', ar: 'طلب العلم', en: 'Seeking knowledge' },
  },
  {
    id: 14,
    arabic: 'الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ',
    text: {
      bn: 'উত্তম কথাও একটি সদকা।',
      ar: 'الكلمة الطيبة صدقة.',
      en: 'A good word is charity.',
    },
    narrator: { bn: 'হযরত আবু হুরায়রা (রা.)', ar: 'أبو هريرة رضي الله عنه', en: 'Abu Hurairah (RA)' },
    source: { bn: 'সহিহ বুখারি ২৯৮৯; সহিহ মুসলিম ১০০৯', ar: 'صحيح البخاري ٢٩٨٩، صحيح مسلم ١٠٠٩', en: 'Sahih al-Bukhari 2989; Sahih Muslim 1009' },
    topic: { bn: 'সদকা', ar: 'الصدقة', en: 'Charity' },
  },
];
