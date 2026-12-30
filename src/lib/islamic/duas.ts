import type { Language } from '../translations';

export type DuaGroup = 'morning' | 'daily' | 'quran';

export interface Dua {
  id: string;
  group: DuaGroup;
  title: Record<Language, string>;
  arabic: string;
  translit: string;
  meaning: { bn: string; en: string };
  /** how many times (morning/evening adhkar) */
  repeat?: number;
  source: string;
}

export const DUA_GROUPS: Record<DuaGroup, Record<Language, string>> = {
  morning: { bn: 'সকাল-সন্ধ্যার যিকির', ar: 'أذكار الصباح والمساء', en: 'Morning & Evening Adhkar' },
  daily: { bn: 'প্রতিদিনের দোয়া', ar: 'أدعية اليوم والليلة', en: 'Everyday Duas' },
  quran: { bn: 'কুরআনের দোয়া', ar: 'أدعية من القرآن', en: 'Duas from the Quran' },
};

export const DUAS: Dua[] = [
  // ---------------- morning & evening ----------------
  {
    id: 'ayat-kursi',
    group: 'morning',
    title: { bn: 'আয়াতুল কুরসি', ar: 'آية الكرسي', en: 'Ayat al-Kursi' },
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    translit:
      "Allahu la ilaha illa huwal-hayyul-qayyum. La ta'khudhuhu sinatun wa la nawm. Lahu ma fis-samawati wa ma fil-ard. Man dhal-ladhi yashfa'u 'indahu illa bi-idhnih. Ya'lamu ma bayna aydihim wa ma khalfahum, wa la yuhituna bi-shay'im-min 'ilmihi illa bima sha'. Wasi'a kursiyyuhus-samawati wal-ard, wa la ya'uduhu hifzuhuma, wa huwal-'aliyyul-'azim.",
    meaning: {
      bn: 'আল্লাহ, তিনি ছাড়া কোনো ইলাহ নেই; তিনি চিরঞ্জীব, সর্বসত্তার ধারক। তাঁকে তন্দ্রা ও নিদ্রা স্পর্শ করে না। আসমান ও জমিনে যা কিছু আছে সবই তাঁর। কে আছে যে তাঁর অনুমতি ছাড়া তাঁর কাছে সুপারিশ করবে? তাদের সামনে ও পেছনে যা আছে তিনি তা জানেন; তাঁর জ্ঞানের কিছুই তারা আয়ত্ত করতে পারে না, তবে তিনি যতটুকু চান। তাঁর কুরসি আসমান ও জমিন পরিব্যাপ্ত; এ দুটির রক্ষণাবেক্ষণ তাঁকে ক্লান্ত করে না। তিনি সর্বোচ্চ, মহান।',
      en: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and the earth. Who can intercede with Him except by His permission? He knows what is before them and what is behind them, and they encompass nothing of His knowledge except what He wills. His Kursi extends over the heavens and the earth, and their preservation does not tire Him. He is the Most High, the Most Great.',
    },
    repeat: 1,
    source: 'Al-Baqarah 2:255',
  },
  {
    id: 'sayyid-istighfar',
    group: 'morning',
    title: { bn: 'সাইয়িদুল ইস্তিগফার', ar: 'سيد الاستغفار', en: 'Sayyid al-Istighfar' },
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    translit:
      "Allahumma anta rabbi la ilaha illa ant, khalaqtani wa ana 'abduk, wa ana 'ala 'ahdika wa wa'dika mastata't, a'udhu bika min sharri ma sana't, abu'u laka bi-ni'matika 'alayya, wa abu'u laka bi-dhanbi faghfir li, fa-innahu la yaghfirudh-dhunuba illa ant.",
    meaning: {
      bn: 'হে আল্লাহ! আপনি আমার রব, আপনি ছাড়া কোনো ইলাহ নেই। আপনি আমাকে সৃষ্টি করেছেন, আমি আপনার বান্দা। আমি সাধ্যমতো আপনার অঙ্গীকার ও প্রতিশ্রুতির ওপর আছি। আমার কৃতকর্মের অনিষ্ট থেকে আপনার আশ্রয় চাই। আমার প্রতি আপনার নিয়ামত স্বীকার করছি এবং আমার গুনাহও স্বীকার করছি; সুতরাং আমাকে ক্ষমা করুন, কারণ আপনি ছাড়া কেউ গুনাহ ক্ষমা করতে পারে না।',
      en: 'O Allah, You are my Lord; there is no deity but You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins except You.',
    },
    repeat: 1,
    source: 'Sahih al-Bukhari 6306',
  },
  {
    id: 'bismillah-protection',
    group: 'morning',
    title: { bn: 'সব অনিষ্ট থেকে সুরক্ষার দোয়া', ar: 'دعاء الحفظ', en: 'Protection from all harm' },
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    translit: "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i wa huwas-sami'ul-'alim.",
    meaning: {
      bn: 'আল্লাহর নামে, যাঁর নামের বরকতে আসমান ও জমিনের কোনো কিছুই ক্ষতি করতে পারে না; তিনি সর্বশ্রোতা, সর্বজ্ঞ।',
      en: 'In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.',
    },
    repeat: 3,
    source: 'Abu Dawud 5088; At-Tirmidhi 3388',
  },
  {
    id: 'raditu',
    group: 'morning',
    title: { bn: 'সন্তুষ্টির ঘোষণা', ar: 'رضيت بالله ربًا', en: 'Contentment with Allah' },
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    translit: "Raditu billahi rabba, wa bil-islami dina, wa bi-Muhammadin sallallahu 'alayhi wa sallama nabiyya.",
    meaning: {
      bn: 'আমি আল্লাহকে রব হিসেবে, ইসলামকে দ্বীন হিসেবে এবং মুহাম্মাদ ﷺ-কে নবী হিসেবে পেয়ে সন্তুষ্ট।',
      en: 'I am pleased with Allah as my Lord, with Islam as my religion and with Muhammad ﷺ as my Prophet.',
    },
    repeat: 3,
    source: 'Abu Dawud 5072; At-Tirmidhi 3389',
  },
  {
    id: 'hasbiyallah',
    group: 'morning',
    title: { bn: 'আল্লাহই যথেষ্ট', ar: 'حسبي الله', en: 'Allah is sufficient for me' },
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    translit: "Hasbiyallahu la ilaha illa huwa, 'alayhi tawakkaltu wa huwa rabbul-'arshil-'azim.",
    meaning: {
      bn: 'আল্লাহই আমার জন্য যথেষ্ট, তিনি ছাড়া কোনো ইলাহ নেই। তাঁরই ওপর ভরসা করেছি, আর তিনি মহান আরশের রব।',
      en: 'Allah is sufficient for me; there is no deity but Him. In Him I put my trust, and He is the Lord of the Mighty Throne.',
    },
    repeat: 7,
    source: 'At-Tawbah 9:129 · Abu Dawud 5081',
  },
  {
    id: 'subhanallah-wa-bihamdihi',
    group: 'morning',
    title: { bn: 'তাসবিহ', ar: 'التسبيح', en: 'Glorification' },
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    translit: 'Subhanallahi wa bihamdihi.',
    meaning: {
      bn: 'আল্লাহ পবিত্র এবং সকল প্রশংসা তাঁর।',
      en: 'Glory be to Allah and all praise is His.',
    },
    repeat: 100,
    source: 'Sahih Muslim 2692; Sahih al-Bukhari 6405',
  },
  {
    id: 'tahlil',
    group: 'morning',
    title: { bn: 'তাওহিদের যিকির', ar: 'التهليل', en: 'Declaration of Oneness' },
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    translit: "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa 'ala kulli shay'in qadir.",
    meaning: {
      bn: 'আল্লাহ ছাড়া কোনো ইলাহ নেই, তিনি এক, তাঁর কোনো শরিক নেই। রাজত্ব তাঁরই, প্রশংসা তাঁরই, এবং তিনি সব কিছুর ওপর সর্বশক্তিমান।',
      en: 'There is no deity but Allah alone, without partner. His is the dominion and His is the praise, and He is over all things capable.',
    },
    repeat: 10,
    source: 'Sahih al-Bukhari 6403; Sahih Muslim 2691',
  },

  // ---------------- everyday ----------------
  {
    id: 'waking',
    group: 'daily',
    title: { bn: 'ঘুম থেকে জেগে', ar: 'عند الاستيقاظ', en: 'Upon waking up' },
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    translit: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur.",
    meaning: {
      bn: 'সকল প্রশংসা আল্লাহর, যিনি আমাদের (ঘুমের) মৃত্যুর পর জীবিত করেছেন, আর তাঁরই কাছে পুনরুত্থান।',
      en: 'All praise is for Allah who gave us life after causing us to die, and to Him is the resurrection.',
    },
    source: 'Sahih al-Bukhari 6312',
  },
  {
    id: 'sleeping',
    group: 'daily',
    title: { bn: 'ঘুমানোর আগে', ar: 'قبل النوم', en: 'Before sleeping' },
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    translit: 'Bismika Allahumma amutu wa ahya.',
    meaning: {
      bn: 'হে আল্লাহ! আপনার নামেই আমি মৃত্যুবরণ করি (ঘুমাই) এবং জীবিত হই (জাগি)।',
      en: 'In Your name, O Allah, I die and I live.',
    },
    source: 'Sahih al-Bukhari 6324',
  },
  {
    id: 'before-eating',
    group: 'daily',
    title: { bn: 'খাওয়ার শুরুতে', ar: 'قبل الطعام', en: 'Before eating' },
    arabic: 'بِسْمِ اللَّهِ',
    translit: 'Bismillah. (If forgotten: Bismillahi awwalahu wa akhirahu.)',
    meaning: {
      bn: 'আল্লাহর নামে (শুরু করছি)। শুরুতে ভুলে গেলে মনে পড়ার সময় বলবে: “বিসমিল্লাহি আউয়ালাহু ওয়া আখিরাহু” — শুরু ও শেষ আল্লাহর নামে।',
      en: 'In the name of Allah. If you forget at the start, say when you remember: “In the name of Allah at its beginning and its end.”',
    },
    source: 'Abu Dawud 3767; At-Tirmidhi 1858',
  },
  {
    id: 'after-eating',
    group: 'daily',
    title: { bn: 'খাওয়ার পরে', ar: 'بعد الطعام', en: 'After eating' },
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    translit: "Alhamdu lillahil-ladhi at'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah.",
    meaning: {
      bn: 'সকল প্রশংসা আল্লাহর, যিনি আমাকে এটি খাওয়ালেন এবং আমার কোনো শক্তি-সামর্থ্য ছাড়াই আমাকে এ রিজিক দিলেন।',
      en: 'All praise is for Allah who fed me this and provided it for me without any might or power from me.',
    },
    source: 'Abu Dawud 4023; At-Tirmidhi 3458',
  },
  {
    id: 'leaving-home',
    group: 'daily',
    title: { bn: 'ঘর থেকে বের হওয়ার সময়', ar: 'عند الخروج من البيت', en: 'Leaving the house' },
    arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    translit: "Bismillah, tawakkaltu 'alallah, wa la hawla wa la quwwata illa billah.",
    meaning: {
      bn: 'আল্লাহর নামে (বের হচ্ছি), আল্লাহর ওপর ভরসা করলাম; আল্লাহর সাহায্য ছাড়া কোনো উপায় ও শক্তি নেই।',
      en: 'In the name of Allah, I put my trust in Allah, and there is no might nor power except with Allah.',
    },
    source: 'Abu Dawud 5095; At-Tirmidhi 3426',
  },
  {
    id: 'entering-toilet',
    group: 'daily',
    title: { bn: 'টয়লেটে প্রবেশের আগে', ar: 'عند دخول الخلاء', en: 'Before entering the toilet' },
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    translit: "Allahumma inni a'udhu bika minal-khubuthi wal-khaba'ith.",
    meaning: {
      bn: 'হে আল্লাহ! আমি আপনার কাছে অপবিত্র পুরুষ ও নারী জিন থেকে আশ্রয় চাই।',
      en: 'O Allah, I seek refuge in You from the male and female evil ones.',
    },
    source: 'Sahih al-Bukhari 142; Sahih Muslim 375',
  },
  {
    id: 'leaving-toilet',
    group: 'daily',
    title: { bn: 'টয়লেট থেকে বের হয়ে', ar: 'عند الخروج من الخلاء', en: 'After leaving the toilet' },
    arabic: 'غُفْرَانَكَ',
    translit: 'Ghufranak.',
    meaning: { bn: '(হে আল্লাহ!) আপনার কাছে ক্ষমা চাই।', en: '(O Allah,) I seek Your forgiveness.' },
    source: 'Abu Dawud 30; At-Tirmidhi 7',
  },
  {
    id: 'entering-masjid',
    group: 'daily',
    title: { bn: 'মসজিদে প্রবেশের সময়', ar: 'عند دخول المسجد', en: 'Entering the mosque' },
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    translit: 'Allahummaf-tah li abwaba rahmatik.',
    meaning: { bn: 'হে আল্লাহ! আমার জন্য আপনার রহমতের দরজাগুলো খুলে দিন।', en: 'O Allah, open for me the gates of Your mercy.' },
    source: 'Sahih Muslim 713',
  },
  {
    id: 'leaving-masjid',
    group: 'daily',
    title: { bn: 'মসজিদ থেকে বের হওয়ার সময়', ar: 'عند الخروج من المسجد', en: 'Leaving the mosque' },
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    translit: "Allahumma inni as'aluka min fadlik.",
    meaning: { bn: 'হে আল্লাহ! আমি আপনার অনুগ্রহ প্রার্থনা করছি।', en: 'O Allah, I ask You of Your bounty.' },
    source: 'Sahih Muslim 713',
  },
  {
    id: 'travel',
    group: 'daily',
    title: { bn: 'যানবাহনে আরোহণের দোয়া', ar: 'دعاء الركوب', en: 'Boarding a vehicle' },
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    translit: 'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun.',
    meaning: {
      bn: 'পবিত্র সেই সত্তা, যিনি একে আমাদের বশীভূত করে দিয়েছেন, অথচ আমরা একে বশ করতে সক্ষম ছিলাম না। আর নিশ্চয়ই আমরা আমাদের রবের কাছে ফিরে যাব।',
      en: 'Glory be to the One who has subjected this to us, though we could never have done so ourselves; and to our Lord we shall surely return.',
    },
    source: 'Az-Zukhruf 43:13–14 · Sahih Muslim 1342',
  },
  {
    id: 'iftar',
    group: 'daily',
    title: { bn: 'ইফতারের দোয়া', ar: 'دعاء الإفطار', en: 'Breaking the fast' },
    arabic: 'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
    translit: "Dhahabaz-zama'u wabtallatil-'uruqu wa thabatal-ajru in sha' Allah.",
    meaning: {
      bn: 'পিপাসা দূর হলো, শিরাগুলো সিক্ত হলো এবং ইনশাআল্লাহ প্রতিদান নির্ধারিত হলো।',
      en: 'The thirst has gone, the veins are moistened and the reward is assured, if Allah wills.',
    },
    source: 'Abu Dawud 2357',
  },

  // ---------------- from the Quran ----------------
  {
    id: 'rabbana-atina',
    group: 'quran',
    title: { bn: 'দুনিয়া ও আখিরাতের কল্যাণ', ar: 'ربنا آتنا في الدنيا حسنة', en: 'Good in this world and the next' },
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    translit: "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina 'adhaban-nar.",
    meaning: {
      bn: 'হে আমাদের রব! আমাদের দুনিয়াতে কল্যাণ দিন, আখিরাতেও কল্যাণ দিন এবং আমাদের জাহান্নামের আজাব থেকে রক্ষা করুন।',
      en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    },
    source: 'Al-Baqarah 2:201',
  },
  {
    id: 'rabbi-zidni',
    group: 'quran',
    title: { bn: 'জ্ঞান বৃদ্ধির দোয়া', ar: 'رب زدني علمًا', en: 'For increase in knowledge' },
    arabic: 'رَّبِّ زِدْنِي عِلْمًا',
    translit: "Rabbi zidni 'ilma.",
    meaning: { bn: 'হে আমার রব! আমার জ্ঞান বৃদ্ধি করে দিন।', en: 'My Lord, increase me in knowledge.' },
    source: 'Ta-Ha 20:114',
  },
  {
    id: 'parents',
    group: 'quran',
    title: { bn: 'পিতা-মাতার জন্য দোয়া', ar: 'الدعاء للوالدين', en: 'For one’s parents' },
    arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    translit: 'Rabbir-hamhuma kama rabbayani saghira.',
    meaning: {
      bn: 'হে আমার রব! তাঁদের প্রতি দয়া করুন, যেমন তাঁরা শৈশবে আমাকে লালন-পালন করেছেন।',
      en: 'My Lord, have mercy upon them as they brought me up when I was small.',
    },
    source: "Al-Isra' 17:24",
  },
  {
    id: 'yunus',
    group: 'quran',
    title: { bn: 'বিপদ থেকে মুক্তির দোয়া (দোয়া ইউনুস)', ar: 'دعاء ذي النون', en: 'Dua of Yunus (in distress)' },
    arabic: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    translit: 'La ilaha illa anta subhanaka inni kuntu minaz-zalimin.',
    meaning: {
      bn: 'আপনি ছাড়া কোনো ইলাহ নেই; আপনি পবিত্র, নিশ্চয়ই আমি জালিমদের অন্তর্ভুক্ত ছিলাম।',
      en: 'There is no deity except You; glory be to You. Indeed, I have been of the wrongdoers.',
    },
    source: "Al-Anbiya' 21:87 · At-Tirmidhi 3505",
  },
  {
    id: 'hearts-steadfast',
    group: 'quran',
    title: { bn: 'হেদায়েতের ওপর অটল থাকার দোয়া', ar: 'ربنا لا تزغ قلوبنا', en: 'Steadfastness of the heart' },
    arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ',
    translit: 'Rabbana la tuzigh qulubana ba‘da idh hadaytana wa hab lana min ladunka rahmah, innaka antal-wahhab.',
    meaning: {
      bn: 'হে আমাদের রব! হেদায়েত দেওয়ার পর আমাদের অন্তরকে বক্র করবেন না এবং আপনার পক্ষ থেকে আমাদের রহমত দান করুন। নিশ্চয়ই আপনি মহাদাতা।',
      en: 'Our Lord, let not our hearts deviate after You have guided us, and grant us mercy from Yourself. Indeed, You are the Bestower.',
    },
    source: "Al 'Imran 3:8",
  },
];
